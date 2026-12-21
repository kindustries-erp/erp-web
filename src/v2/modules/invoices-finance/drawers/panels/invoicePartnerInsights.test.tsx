import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { invoiceDrawerApi } from "../../api/invoiceDrawerApi";
import { invoiceLinesExportApi } from "../../api/invoiceLinesExportApi";
import { InvoicePartnerDebtPanel } from "./InvoicePartnerDebtPanel";
import { InvoicePartnerLinesPanel } from "./InvoicePartnerLinesPanel";

const saveBlob = vi.hoisted(() => vi.fn());
vi.mock("@/v2/core/export-jobs/helpers/saveBlob", () => ({ saveBlob }));
vi.mock("../../api/invoiceDrawerApi", async (original) => ({
  ...(await original<typeof import("../../api/invoiceDrawerApi")>()),
  invoiceDrawerApi: {
    partnerLines: vi.fn(),
    partnerItems: vi.fn(),
    partnerLineOptions: vi.fn(),
    partnerItemOptions: vi.fn(),
    partnerDebt: vi.fn(),
  },
}));
vi.mock("../../api/invoiceLinesExportApi", async (original) => ({
  ...(await original<typeof import("../../api/invoiceLinesExportApi")>()),
  invoiceLinesExportApi: {
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));

const api = vi.mocked(invoiceDrawerApi);
const jobs = vi.mocked(invoiceLinesExportApi);
const PARTNER = { taxCode: "0101", direction: "OUT" } as const;

const page = (items: object[]) =>
  ({
    items,
    pagination: { page: 1, pageSize: 50, total: items.length, totalPages: 1 },
    summaries: {},
    extraData: {
      excludedLines: { count: 0, invoiceCount: 0, totalAmount: 0 },
      unmatchedInvoices: 0,
    },
  }) as never;
const job = (over: object = {}) => ({
  jobId: "j1",
  fileName: "Bang_ke.xlsx",
  status: "COMPLETED",
  current: 100,
  total: 100,
  message: "",
  createdAt: "2026-12-20T00:00:00Z",
  canDownload: true,
  ...over,
});
const history = (...items: object[]) =>
  ({ items, total: items.length, page: 1, pageSize: 10 }) as never;

const renderPanel = (panel: React.ReactNode) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      {panel}
    </QueryClientProvider>,
  );

beforeEach(() => {
  vi.resetAllMocks();
  jobs.listBackgroundHistory.mockResolvedValue(history());
  jobs.downloadBackgroundFile.mockResolvedValue(new Blob(["x"]));
  api.partnerLines.mockResolvedValue(
    page([
      { id: "l1", invoiceId: "i1", description: "Dòng lốp", isCounted: true },
    ]),
  );
  api.partnerItems.mockResolvedValue(
    page([
      {
        id: "k1",
        description: "Nhóm lốp",
        quantity: 4,
        averageUnitPrice: 250.5,
        preVatAmount: 1002,
        vatAmount: 80,
        totalAmount: 1082,
        lineCount: 2,
      },
    ]),
  );
});

const exportButton = () => screen.getByRole("button", { name: /Xuất Excel/ });

describe("Bảng kê HHDV: chế độ xem và Excel", () => {
  it("chỉ gọi API của chế độ đang xem; quay lại theo dòng vẫn còn ô tìm kiếm", async () => {
    renderPanel(<InvoicePartnerLinesPanel invoice={PARTNER} />);
    expect(await screen.findByText("Dòng lốp")).toBeInTheDocument();
    expect(api.partnerItems).not.toHaveBeenCalled();
    fireEvent.change(screen.getByPlaceholderText(/Tìm số HĐ/), {
      target: { value: "lốp" },
    });
    await waitFor(() =>
      expect(api.partnerLines).toHaveBeenLastCalledWith(
        PARTNER,
        expect.objectContaining({ search: "lốp" }),
      ),
    );

    fireEvent.click(screen.getByRole("tab", { name: "Theo mặt hàng" }));
    expect(await screen.findByText("Nhóm lốp")).toBeInTheDocument();
    expect(screen.getAllByText("250,5").length).toBeGreaterThan(0);
    expect(api.partnerItems).toHaveBeenCalledWith(
      PARTNER,
      expect.objectContaining({
        pageSize: 50,
        summaryKeys: [
          "quantity",
          "preVatAmount",
          "vatAmount",
          "totalAmount",
          "lineCount",
        ],
      }),
    );

    fireEvent.click(screen.getByRole("tab", { name: "Theo dòng" }));
    expect(await screen.findByPlaceholderText(/Tìm số HĐ/)).toHaveValue("lốp");
  });

  it("xuất Excel theo phạm vi đối tác, xong tự tải; bấm lại cùng bộ lọc thì tải lại file đó", async () => {
    jobs.startBackgroundExport.mockResolvedValueOnce({
      jobId: "j1",
      message: "",
    });
    renderPanel(<InvoicePartnerLinesPanel invoice={PARTNER} />);
    await screen.findByText("Dòng lốp");
    jobs.listBackgroundHistory.mockResolvedValue(history(job()));
    fireEvent.click(exportButton());
    await waitFor(() => expect(saveBlob).toHaveBeenCalledTimes(1));
    expect(saveBlob.mock.calls[0][1]).toBe("Bang_ke.xlsx");
    expect(jobs.startBackgroundExport).toHaveBeenCalledWith(
      expect.objectContaining({ partner_tax_code: "0101", direction: "OUT" }),
    );

    jobs.startBackgroundExport.mockResolvedValueOnce({
      jobId: "j1",
      message: "",
      reused: true,
    });
    await waitFor(() => expect(exportButton()).toBeEnabled());
    fireEvent.click(exportButton());
    await waitFor(() => expect(saveBlob).toHaveBeenCalledTimes(2));
  });

  it("mở lại khi job còn chạy: hiện tiến độ, khóa nút, xong thì tự tải", async () => {
    jobs.listBackgroundHistory.mockResolvedValueOnce(
      history(job({ status: "RUNNING", current: 40, canDownload: false })),
    );
    jobs.listBackgroundHistory.mockResolvedValue(history(job()));
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      renderPanel(<InvoicePartnerLinesPanel invoice={PARTNER} />);
      expect(await screen.findByText("Đang tạo 40%")).toBeInTheDocument();
      await vi.advanceTimersByTimeAsync(5100);
      await waitFor(() => expect(saveBlob).toHaveBeenCalledTimes(1));
    } finally {
      vi.useRealTimers();
    }
  });

  it("server từ chối (quá giới hạn dòng) thì hiện đúng lý do", async () => {
    const toast = vi.spyOn(useV2ToastStore.getState(), "showToast");
    jobs.startBackgroundExport.mockRejectedValue(new Error("Quá 20.000 dòng"));
    renderPanel(<InvoicePartnerLinesPanel invoice={PARTNER} />);
    await screen.findByText("Dòng lốp");
    fireEvent.click(exportButton());
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith({
        title: "Quá 20.000 dòng",
        variant: "destructive",
      }),
    );
    expect(saveBlob).not.toHaveBeenCalled();
  });
});

describe("InvoicePartnerDebtPanel", () => {
  it("không có mã số thuế thì báo rõ, không gọi API", () => {
    renderPanel(
      <InvoicePartnerDebtPanel invoice={{ taxCode: "", direction: "OUT" }} />,
    );
    expect(screen.getByText(/không có mã số thuế/)).toBeInTheDocument();
    expect(api.partnerDebt).not.toHaveBeenCalled();
  });

  it("tải theo MST và chiều; lỗi thì báo lỗi", async () => {
    api.partnerDebt.mockRejectedValue(new Error(""));
    renderPanel(<InvoicePartnerDebtPanel invoice={PARTNER} />);
    expect(
      await screen.findByText(/Không tải được phân tích công nợ/),
    ).toBeInTheDocument();
    expect(api.partnerDebt).toHaveBeenCalledWith(PARTNER);
  });
});
