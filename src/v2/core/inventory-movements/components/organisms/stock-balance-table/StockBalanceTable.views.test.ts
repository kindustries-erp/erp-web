import { describe, expect, it } from "vitest";
import { buildStockBalanceColumns } from "./StockBalanceTable.columns";
import { stockBalanceViewVisibility } from "./StockBalanceTable.views";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("stockBalanceViewVisibility", () => {
  it("chưa có cột Chi nhánh trong view và trong bảng (dòng gộp theo mã hàng)", () => {
    expect("branchId" in stockBalanceViewVisibility.overview).toBe(false);
    expect("branchId" in stockBalanceViewVisibility.all).toBe(false);
    const keys = buildStockBalanceColumns(t, () => {}).map((c) => c.key);
    expect(keys).not.toContain("branchId");
  });

  it("hiện Nhóm sản phẩm ở cả hai view, Loại hàng chỉ ở view Tất cả cột", () => {
    expect(stockBalanceViewVisibility.overview).toMatchObject({
      itemGroup: true,
      itemType: false,
    });
    expect(stockBalanceViewVisibility.all).toMatchObject({
      itemGroup: true,
      itemType: true,
    });
  });
});
