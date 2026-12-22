import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  initMonth,
  monthFirstDay,
  monthLastDay,
} from "@/v2/shared/utils/exportPeriod";
import { saveBlob } from "@/v2/core/export-jobs/helpers/saveBlob";
import { invoiceExportApi } from "../../api/invoiceExportApi";
import { INVOICE_EXPORT_DEFAULT_COLUMNS } from "./invoiceExport.columns.config";
import { InvoiceExportExcelDrawer } from "./InvoiceExportExcelDrawer";

vi.mock("@/v2/core/export-jobs/helpers/saveBlob", () => ({
  saveBlob: vi.fn(),
}));
vi.mock("../../api/invoiceExportApi", () => ({
  invoiceExportApi: {
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn(),
    downloadBackgroundFile: vi.fn(),
  },
}));

const history = (items: unknown[] = []) => ({
  items: items as never[],
  total: items.length,
  page: 1,
  pageSize: 10,
  totalPages: 1,
});
const START = /^(Xuất Excel|Export Excel)$/;

const renderDrawer = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <InvoiceExportExcelDrawer
        onClose={vi.fn()}
        baseQuery={{ direction: "OUT", search: "1847" }}
      />
    </QueryClientProvider>,
  );

describe("InvoiceExportExcelDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(invoiceExportApi.listBackgroundHistory).mockResolvedValue(
      history(),
    );
    vi.mocked(invoiceExportApi.startBackgroundExport).mockResolvedValue({
      jobId: "job-1",
      message: "Đã bắt đầu",
    });
    vi.mocked(invoiceExportApi.downloadBackgroundFile).mockResolvedValue(
      new Blob(),
    );
  });

  it("xuất theo tháng hiện tại với chiều của tab và đủ cột; xong thì tự tải", async () => {
    renderDrawer();
    await waitFor(() =>
      expect(invoiceExportApi.listBackgroundHistory).toHaveBeenCalled(),
    );
    vi.mocked(invoiceExportApi.listBackgroundHistory).mockResolvedValue(
      history([
        {
          jobId: "job-1",
          fileName: "hoa_don.xlsx",
          status: "COMPLETED",
          current: 1,
          total: 1,
          message: "",
          createdAt: "2026-12-18T08:00:00",
          canDownload: true,
        },
      ]),
    );
    fireEvent.click(screen.getByRole("button", { name: START }));

    await waitFor(() =>
      expect(invoiceExportApi.startBackgroundExport).toHaveBeenCalledWith({
        direction: "OUT",
        date_from: monthFirstDay(initMonth()),
        date_to: monthLastDay(initMonth()),
        selected_columns: INVOICE_EXPORT_DEFAULT_COLUMNS,
      }),
    );
    await waitFor(() =>
      expect(invoiceExportApi.downloadBackgroundFile).toHaveBeenCalledWith(
        "job-1",
      ),
    );
    await waitFor(() => expect(saveBlob).toHaveBeenCalledTimes(1));
  });
});
