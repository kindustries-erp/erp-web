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
  getRun: vi.fn(),
  getRunLines: vi.fn(),
}));

vi.mock("../../api/einvoiceSyncFinanceApi", () => ({
  einvoiceSyncFinanceApi: api,
  RUN_LINES_PAGE_SIZE: 1000,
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

import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { InvoiceSyncEventDto } from "../../api/dtos/invoiceSync.dto";
import { useInvoiceSyncRunsStore } from "../../hooks/useInvoiceSyncRunsStore";
import { InvoiceOriginalPdfSyncDrawer } from "./InvoiceOriginalPdfSyncDrawer";

function renderDrawer(direction: "IN" | "OUT" = "OUT") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const onClose = vi.fn();
  render(
    <InvoiceOriginalPdfSyncDrawer
      open
      onClose={onClose}
      initialDirection={direction}
    />,
    { wrapper },
  );
  return { onClose };
}

/** Sự kiện SSE do tracker của trang đẩy vào store. */
const emit = (data: unknown) =>
  act(() =>
    useInvoiceSyncRunsStore.getState().applyEvent(data as InvoiceSyncEventDto),
  );

describe("InvoiceOriginalPdfSyncDrawer", () => {
  beforeEach(() => {
    Object.values(api).forEach((fn) => fn.mockReset());
    useInvoiceSyncRunsStore.getState().clear();
    useV2ToastStore.setState({ toasts: [] });
  });

  it("gửi chiều, includeFailed, runId và hiện từng HĐ trên terminal SSE", async () => {
    api.startOriginalPdfSync.mockResolvedValue({ runId: "x", total: 2 });
    renderDrawer("OUT");
    fireEvent.click(screen.getByRole("switch"));
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));

    await waitFor(() => expect(api.startOriginalPdfSync).toHaveBeenCalled());
    const body = api.startOriginalPdfSync.mock.calls[0][0];
    expect(body).toMatchObject({ direction: "OUT", includeFailed: true });
    expect(body.dateFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(body).not.toHaveProperty("companyTaxCode");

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
    api.startOriginalPdfSync.mockResolvedValue({ runId: "x", total: 0 });
    renderDrawer("IN");
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    await waitFor(() => expect(api.startOriginalPdfSync).toHaveBeenCalled());
    expect(api.startOriginalPdfSync.mock.calls[0][0]).toMatchObject({
      direction: "IN",
      includeFailed: false,
    });
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Bắt đầu" }),
      ).not.toBeDisabled(),
    );
  });

  it("gửi lỗi (khóa bận) thì ghi lỗi server vào terminal", async () => {
    api.startOriginalPdfSync.mockRejectedValue({
      response: { data: { message: "Đang có lượt tải PDF gốc khác" } },
    });
    renderDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(
      await screen.findByText("Đang có lượt tải PDF gốc khác"),
    ).toBeInTheDocument();
  });

  it("mở drawer khi lượt PDF gốc cùng chiều đang chạy: thấy log, khóa nút Bắt đầu", () => {
    emit({
      processId: "p",
      type: "original-pdf",
      runId: "pdf-1",
      seq: 4,
      kind: "original-pdf",
      direction: "OUT",
      trigger: "manual",
      total: 10,
      current: 4,
      completed: false,
      stage: "pdf",
      message: "Đã tải PDF gốc HĐ 4",
    });
    renderDrawer("OUT");
    expect(screen.getByText("Đã tải PDF gốc HĐ 4")).toBeInTheDocument();
    expect(screen.getByText(/Lượt đang chạy từ/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bắt đầu" })).toBeDisabled();
  });

  it("409 kèm runId thì nối vào lượt đang chạy", async () => {
    api.startOriginalPdfSync.mockRejectedValue({
      response: {
        status: 409,
        data: { code: "INVOICE_SYNC_RUNNING", message: "Bận", runId: "pdf-9" },
      },
    });
    api.getRun.mockResolvedValue({
      id: "pdf-9",
      kind: "original-pdf",
      direction: "OUT",
      trigger: "hook",
      status: "running",
      current: 0,
      total: 2,
      lastMessage: null,
      currentItem: null,
      lastSeq: 0,
      startedBy: null,
      startedByName: null,
      startedAt: "2026-12-18T07:00:00.000Z",
      finishedAt: null,
      heartbeatAt: "2026-12-18T07:00:00.000Z",
    });
    api.getRunLines.mockResolvedValue({ items: [] });
    renderDrawer("OUT");
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(await screen.findByText(/Sau lượt đồng bộ/)).toBeInTheDocument();
    expect(screen.queryByText("Bận")).toBeNull();
  });

  it("đóng khi lượt còn chạy thì báo chạy nền", async () => {
    api.startOriginalPdfSync.mockReturnValue(new Promise(() => {}));
    const { onClose } = renderDrawer();
    fireEvent.click(screen.getByRole("button", { name: "Bắt đầu" }));
    await waitFor(() => expect(api.startOriginalPdfSync).toHaveBeenCalled());
    const closeButtons = screen.getAllByRole("button", { name: "Đóng" });
    fireEvent.click(closeButtons[closeButtons.length - 1]);
    expect(onClose).toHaveBeenCalled();
    expect(useV2ToastStore.getState().toasts[0]?.title).toBe(
      "Đồng bộ vẫn chạy nền",
    );
  });
});
