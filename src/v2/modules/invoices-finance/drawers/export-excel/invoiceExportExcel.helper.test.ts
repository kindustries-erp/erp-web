import { describe, expect, it } from "vitest";
import {
  buildInvoiceExportPayload,
  countInvoiceExportFilters,
} from "./invoiceExportExcel.helper";

const base = {
  direction: "OUT" as const,
  search: " 1847 ",
  date_from: "2026-12-01",
};

describe("invoiceExportExcel.helper", () => {
  it("theo kỳ: dùng khoảng ngày của kỳ, bỏ từ khóa", () => {
    expect(
      buildInvoiceExportPayload({
        mode: "by-period",
        dateFrom: "2026-11-01",
        dateTo: "2026-11-30",
        base,
        selectedColumns: ["invoiceNo"],
      }),
    ).toEqual({
      direction: "OUT",
      date_from: "2026-11-01",
      date_to: "2026-11-30",
      selected_columns: ["invoiceNo"],
    });
  });

  it("theo filter: chiều, từ khóa đã trim và ngày của bảng", () => {
    expect(
      buildInvoiceExportPayload({
        mode: "by-current-filter",
        dateFrom: "x",
        dateTo: "y",
        base,
        selectedColumns: [],
      }),
    ).toEqual({
      direction: "OUT",
      search: "1847",
      date_from: "2026-12-01",
      selected_columns: [],
    });
  });

  it("đếm điều kiện lọc", () => {
    expect(countInvoiceExportFilters(base)).toBe(2);
    expect(countInvoiceExportFilters({ direction: "IN" })).toBe(0);
  });
});
