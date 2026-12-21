import { describe, expect, it } from "vitest";
import {
  invoiceStockGap,
  isInvoiceLinkOpen,
  recentDateRange,
  type InvoiceStockBalanceRow,
} from "./invoiceStock";

describe("invoiceStock domain", () => {
  it("chênh lệch = tồn hóa đơn trừ tồn thật", () => {
    const row = { qtyOnHand: 6, realQtyOnHand: 10 } as InvoiceStockBalanceRow;
    expect(invoiceStockGap(row)).toBe(-4);
  });

  it("chỉ PENDING và SHORT là đang chờ xử lý", () => {
    expect(isInvoiceLinkOpen("PENDING")).toBe(true);
    expect(isInvoiceLinkOpen("SHORT")).toBe(true);
    expect(isInvoiceLinkOpen("POSTED")).toBe(false);
    expect(isInvoiceLinkOpen("IGNORED")).toBe(false);
  });

  it("khoảng ngày gần nhất tính cả hôm nay và qua được đầu tháng", () => {
    expect(recentDateRange(31, new Date(2026, 11, 20))).toEqual({
      dateFrom: "2026-11-20",
      dateTo: "2026-12-20",
    });
    expect(recentDateRange(1, new Date(2027, 0, 1))).toEqual({
      dateFrom: "2027-01-01",
      dateTo: "2027-01-01",
    });
  });
});
