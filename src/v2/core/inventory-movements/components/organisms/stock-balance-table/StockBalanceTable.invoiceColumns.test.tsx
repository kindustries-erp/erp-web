import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { InvoiceStockBalanceRow } from "../../../domain/invoiceStock";
import { buildInvoiceStockBalanceColumns } from "./StockBalanceTable.invoiceColumns";

const row = {
  id: "b1",
  branchId: null,
  itemCode: "PT-001",
  itemName: "Má phanh",
  unit: "Bộ",
  qtyOnHand: 6,
  realQtyOnHand: 10,
  avgCost: 100,
  inventoryValue: 600,
  qtyReceived: 8,
  qtyIssued: 2,
  qtyAdjusted: 0,
  updatedAt: "2026-12-20",
} as InvoiceStockBalanceRow;
const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("buildInvoiceStockBalanceColumns", () => {
  const columns = buildInvoiceStockBalanceColumns(t, vi.fn());
  const keys = columns.map((c) => c.key);

  it("Tồn thật và Chênh lệch đứng ngay sau Tồn hóa đơn, không có cột Điều chỉnh", () => {
    const at = keys.indexOf("qtyOnHand");
    expect(keys.slice(at, at + 3)).toEqual([
      "qtyOnHand",
      "realQtyOnHand",
      "gap",
    ]);
    expect(keys).not.toContain("qtyAdjusted");
    expect(columns[at].label).toBe("Tồn hóa đơn");
  });

  it("hai cột thêm không khai báo lọc hay tổng (API tính sau truy vấn)", () => {
    for (const key of ["realQtyOnHand", "gap"]) {
      const column = columns.find((c) => c.key === key)!;
      expect(column.filter).toBeUndefined();
      expect(column.summary).toBeUndefined();
    }
  });

  it("chênh lệch = tồn hóa đơn trừ tồn thật", () => {
    render(<>{columns.find((c) => c.key === "gap")!.cell(row, 0)}</>);
    expect(screen.getByText("-4")).toBeTruthy();
  });
});
