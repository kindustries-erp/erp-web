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
      return String(fallback.defaultValue ?? key).replace(
        /\{\{(\w+)\}\}/g,
        (_m, k: string) => String(fallback[k]),
      );
    },
    locale: "vi",
  }),
}));

import { InvoiceSyncDrawerV2 } from "./InvoiceSyncDrawerV2";

const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function renderDrawer() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  render(
    <InvoiceSyncDrawerV2
      open
      onClose={vi.fn()}
      initialDirection="IN"
      canEdit
      onOpenLogin={vi.fn()}
    />,
    { wrapper },
  );
}

const emit = (data: unknown) =>
  act(() =>
    fetchEventSource.mock.calls[0][1].onmessage({ data: JSON.stringify(data) }),
  );

describe("InvoiceSyncDrawerV2", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    fetchEventSource.mockReset().mockReturnValue(new Promise(() => {}));
    api.getPortalConfig.mockResolvedValue({
      hasToken: true,
      hasCookies: true,
      username: "u",
      hasPassword: true,
    });
  });

  it("đồng bộ Cổng: gửi runId đã tạo trước, terminal gom dòng theo hóa đơn rồi hiện tổng kết", async () => {
    let resolve!: (v: unknown) => void;
    api.syncPortal.mockReturnValue(new Promise((r) => (resolve = r)));
    renderDrawer();
    const start = await screen.findByRole("button", {
      name: /Bắt đầu đồng bộ/,
    });
    await waitFor(() => expect(start).not.toBeDisabled());
    fireEvent.click(start);

    await waitFor(() => expect(api.syncPortal).toHaveBeenCalled());
    const body = api.syncPortal.mock.calls[0][0];
    expect(body).toMatchObject({ direction: "IN" });
    expect(body.runId).toMatch(UUID);
    expect(body.dateFrom).toMatch(/^\d{4}-\d{2}-01$/);

    const base = {
      processId: "p",
      type: "sync",
      completed: false,
      runId: body.runId,
    };
    emit({
      ...base,
      processId: "cron",
      runId: "other",
      total: 0,
      current: 0,
      message: "của cron",
    });
    emit({
      ...base,
      total: 2,
      current: 1,
      stage: "store",
      level: "success",
      message: "Thêm mới",
      invoiceId: "inv-1",
      currentItem: "HĐ 1847 · C26MSP",
    });
    expect(screen.getByText("▸ HĐ 1847 · C26MSP")).toBeInTheDocument();
    expect(screen.getByText("[store]")).toBeInTheDocument();
    expect(screen.queryByText("của cron")).toBeNull();

    await act(async () =>
      resolve({
        totalItemsFetched: 2,
        totalFromPortal: 2,
        pagesFetched: 1,
        imported: 1,
        skipped: 1,
        direction: "IN",
        errors: [],
        xmlDownloadQueued: 1,
      }),
    );
    expect(await screen.findByText("Lấy từ Cổng")).toBeInTheDocument();
  });

  it("request lỗi thì ghi lỗi của server vào terminal", async () => {
    api.syncPortal.mockRejectedValue({
      response: { data: { message: "Token Cổng Thuế hết hạn" } },
    });
    renderDrawer();
    const start = await screen.findByRole("button", {
      name: /Bắt đầu đồng bộ/,
    });
    await waitFor(() => expect(start).not.toBeDisabled());
    fireEvent.click(start);
    expect(
      await screen.findByText("Token Cổng Thuế hết hạn"),
    ).toBeInTheDocument();
  });

  it("nhập XML: chọn tệp, gửi kèm runId và hiện tổng kết", async () => {
    api.importXml.mockResolvedValue({
      importId: "i",
      runId: "r",
      direction: "IN",
      total: 1,
      created: 1,
      skipped: [],
      errors: [],
      pdfAttached: [],
      pdfOrphans: [],
    });
    renderDrawer();
    fireEvent.click(await screen.findByRole("tab", { name: "Tải file lên" }));
    const input =
      document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    const xml = new File(["<x/>"], "hd.xml", { type: "text/xml" });
    fireEvent.change(input!, { target: { files: [xml] } });

    fireEvent.click(await screen.findByRole("button", { name: "Nhập 1 tệp" }));
    await waitFor(() => expect(api.importXml).toHaveBeenCalled());
    const [direction, files, runId] = api.importXml.mock.calls[0];
    expect(direction).toBe("IN");
    expect(files).toEqual([xml]);
    expect(runId).toMatch(UUID);
    expect(await screen.findByText("Tổng file XML")).toBeInTheDocument();
  });
});
