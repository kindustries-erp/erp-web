import { describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { TableSortState } from "@/v2/shared/types/v2-table";
import {
  invoiceLinesExportApi,
  toLinesExportPayload,
} from "./invoiceLinesExportApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "",
}));

describe("invoiceLinesExportApi", () => {
  it("gửi bộ lọc của bảng theo dòng, không gửi trang và cột tổng", async () => {
    const payload = toLinesExportPayload(
      { taxCode: "0101", direction: "OUT" },
      {
        page: 3,
        pageSize: 50,
        sorts: [{ columnKey: "totalAmount", direction: TableSortState.DESC }],
        columnFilters: { unit: ["Cái"] },
        columnSearch: {},
        columnOperators: {},
        dateRanges: {},
        search: " lốp ",
        summaryKeys: ["totalAmount"],
      },
    );
    expect(payload).toEqual({
      partner_tax_code: "0101",
      direction: "OUT",
      search: "lốp",
      sort: "-totalAmount",
      column_filters: '{"unit":["Cái"]}',
    });
    vi.mocked(v2HttpClient.post).mockResolvedValue({ data: { jobId: "j" } });
    await invoiceLinesExportApi.startBackgroundExport(payload);
    expect(v2HttpClient.post).toHaveBeenCalledWith(
      "/api/v2/invoices/lines/export",
      payload,
    );
  });
});
