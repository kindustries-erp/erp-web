import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  syncPortal: vi.fn(),
  bulkDownloadXml: vi.fn(),
  importXml: vi.fn(),
  login: vi.fn(),
  startOriginalPdfSync: vi.fn(),
  getPortalConfig: vi.fn(),
  getCaptcha: vi.fn(),
}));
const { fetchEventSource } = vi.hoisted(() => ({ fetchEventSource: vi.fn() }));

vi.mock("../../api/invoiceSyncApi", () => ({
  invoiceSyncApi: api,
  INVOICE_SYNC_STREAM_PATH: "/api/v1/erp-invoices/portal/progress",
}));
vi.mock("@microsoft/fetch-event-source", () => ({ fetchEventSource }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (sel: (s: { accessToken: string }) => unknown) =>
    sel({ accessToken: "tok" }),
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (key: string, fallback?: string | Record<string, unknown>) => {
      if (typeof fallback !== "object") return fallback ?? key;
      return String(fallback.defaultValue ?? key);
    },
    locale: "vi",
  }),
}));

import { InvoiceOriginalPdfSyncDrawer } from "./InvoiceOriginalPdfSyncDrawer";

function renderDrawer(direction: "IN" | "OUT" = "OUT") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  render(
    <InvoiceOriginalPdfSyncDrawer
      open
      onClose={vi.fn()}
      initialDirection={direction}
    />,
    { wrapper },
  );
}

const emit = (data: unknown) =>
  act(() =>
    fetchEventSource.mock.calls[0][1].onmessage({ data: JSON.stringify(data) }),
  );

describe("InvoiceOriginalPdfSyncDrawer", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    fetchEventSource.mockReset().mockReturnValue(new Promise(() => {}));
    api.getPortalConfig.mockResolvedValue({
      hasToken: true,
      hasCookies: true,
      username: "0318334886-003",
      hasPassword: true,
    });
  });

  it("gửi chiều, includeFailed, runId và hiện từng HĐ trên terminal SSE", async () => {
    api.startOriginalPdfSync.mockResolvedValue({
      syncId: "s1",
      totalFound: 2,
      status: "in_progress",
    });
    renderDrawer("OUT");
    expect(await screen.findByDisplayValue("0318334886")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));

    await waitFor(() => expect(api.startOriginalPdfSync).toHaveBeenCalled());
    const body = api.startOriginalPdfSync.mock.calls[0][0];
    expect(body).toMatchObject({
      companyTaxCode: "0318334886",
      syncType: "sold",
      includeFailed: true,
    });
    expect(body).not.toHaveProperty("queryType");

    const base = {
      processId: "sync-progress",
      type: "original-pdf",
      runId: body.runId,
      total: 2,
    };
    emit({
      ...base,
      current: 1,
      completed: false,
      stage: "pdf",
      level: "success",
      message: "Đã tải PDF gốc (S-Invoice)",
      invoiceId: "inv-1",
      currentItem: "HĐ 1853 · C26TGA",
    });
    emit({ ...base, runId: "khac", current: 1, message: "lượt khác" });
    emit({
      ...base,
      current: 2,
      completed: true,
      stage: "done",
      level: "warn",
      message: "PDF gốc: 1 thành công, 1 lỗi / 2 hóa đơn",
    });

    expect(
      await screen.findByText("Đã tải PDF gốc (S-Invoice)"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("PDF gốc: 1 thành công, 1 lỗi / 2 hóa đơn"),
    ).toBeInTheDocument();
    expect(screen.queryByText("lượt khác")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bắt đầu" })).not.toBeDisabled();
  });

  it("không có HĐ nào cần tải thì không kẹt trạng thái đang chạy", async () => {
    api.startOriginalPdfSync.mockResolvedValue({
      syncId: "s1",
      totalFound: 0,
      status: "completed",
    });
    renderDrawer("IN");
    await screen.findByDisplayValue("0318334886");
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    await waitFor(() => expect(api.startOriginalPdfSync).toHaveBeenCalled());
    expect(api.startOriginalPdfSync.mock.calls[0][0]).toMatchObject({
      syncType: "purchase",
      includeFailed: false,
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Bắt đầu" }),
      ).not.toBeDisabled(),
    );
  });

  it("thiếu MST thì báo lỗi tại ô, không gọi API", async () => {
    api.getPortalConfig.mockResolvedValue({
      hasToken: false,
      hasCookies: false,
      username: "",
      hasPassword: false,
    });
    renderDrawer();
    await waitFor(() => expect(api.getPortalConfig).toHaveBeenCalled());
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(await screen.findByText("Bắt buộc nhập")).toBeInTheDocument();
    expect(api.startOriginalPdfSync).not.toHaveBeenCalled();
  });

  it("gửi lỗi (khóa bận) thì ghi lỗi server vào terminal", async () => {
    api.startOriginalPdfSync.mockRejectedValue({
      response: { data: { message: "Đang có lượt tải PDF gốc khác" } },
    });
    renderDrawer();
    await screen.findByDisplayValue("0318334886");
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(
      await screen.findByText("Đang có lượt tải PDF gốc khác"),
    ).toBeInTheDocument();
  });
});
