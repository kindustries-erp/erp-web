import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { StockBalanceRow } from "../../../domain/stockBalance";
import { buildStockBalanceColumns } from "./StockBalanceTable.columns";
import { buildStockBalanceCatalogColumns } from "./StockBalanceTable.catalogColumns";

const row: StockBalanceRow = {
  id: "i1",
  branchId: null,
  itemCode: "VT-01",
  itemName: "Lọc gió",
  unit: "Cái",
  itemType: "VT",
  itemGroup: "VT-PT",
  qtyOnHand: 0,
  avgCost: 0,
  inventoryValue: 0,
  qtyReceived: 0,
  qtyIssued: 0,
  qtyAdjusted: 0,
  updatedAt: "2026-01-01",
};

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("buildStockBalanceCatalogColumns", () => {
  const columns = buildStockBalanceCatalogColumns(t);

  it("có cột Loại hàng và Nhóm sản phẩm, lọc dạng SELECT", () => {
    expect(columns.map((c) => c.key)).toEqual(["itemType", "itemGroup"]);
    expect(columns.map((c) => c.label)).toEqual(["Loại hàng", "Nhóm sản phẩm"]);
    columns.forEach((c) => expect(c.filter?.valueType).toBe("select"));
  });

  it("hiển thị giá trị, thiếu nhóm thì hiện gạch ngang", () => {
    const [typeCol, groupCol] = columns;
    render(
      <>
        <div>{typeCol.cell?.(row, 0)}</div>
        <div>{groupCol.cell?.({ ...row, itemGroup: null }, 0)}</div>
      </>,
    );
    expect(screen.getByText("VT")).toBeTruthy();
    expect(screen.getByText("—")).toBeTruthy();
  });

  it("được chèn ngay sau Tên hàng trong bảng tồn", () => {
    const keys = buildStockBalanceColumns(t, () => {}).map((c) => c.key);
    const at = keys.indexOf("itemName");
    expect(keys.slice(at + 1, at + 3)).toEqual(["itemType", "itemGroup"]);
  });
});
