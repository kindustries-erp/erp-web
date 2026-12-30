import { describe, expect, it } from "vitest";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  invoiceTabDirection,
  invoiceViewTabKey,
  parseInvoiceLineGroup,
  toItemsExportQuery,
  withInvoiceLineGroup,
} from "./invoiceView.rule";

const query = createInitialQuery({
  search: "lốp",
  columnFilters: { unit: ["Cái"] },
  dateRanges: { invoiceDate: { from: "2026-12-01", to: "2026-12-31" } },
});

describe("invoiceView.rule", () => {
  it("khóa tab theo chiều và cách xem, đọc ngược lại được chiều", () => {
    expect(invoiceViewTabKey("IN", "invoices")).toBe("in");
    expect(invoiceViewTabKey("OUT", "lines")).toBe("out-lines");
    expect(invoiceTabDirection("out-items")).toBe("OUT");
    expect(invoiceTabDirection("in-lines")).toBe("IN");
    expect(invoiceTabDirection("overview")).toBeNull();
  });

  it("bộ lọc nhanh thành điều kiện lineGroup, giữ bộ lọc cột đang có", () => {
    expect(withInvoiceLineGroup(query, "all")).toBe(query);
    expect(withInvoiceLineGroup(query, "discount").columnFilters).toEqual({
      unit: ["Cái"],
      lineGroup: ["DISCOUNT"],
    });
    expect(parseInvoiceLineGroup("la")).toBe("all");
  });

  it("xuất từ bảng mặt hàng chỉ giữ khoảng ngày", () => {
    expect(toItemsExportQuery(query)).toMatchObject({
      search: "",
      columnFilters: {},
      dateRanges: query.dateRanges,
    });
  });
});
