import { describe, expect, it } from "vitest";
import { buildGarageStockTabTooltipRows } from "./GarageStockBalancesPage.tabs";

const t = (_key: string, fallback: string) => fallback;

describe("buildGarageStockTabTooltipRows", () => {
  it("nhóm có tiêu đề đầu, mỗi số liệu là một dòng có nhãn và giá trị đầy đủ", () => {
    const rows =
      buildGarageStockTabTooltipRows("ALL", 1200, 4_500_000, t) ?? [];
    expect(rows[0]).toEqual({ label: "Tồn kho" });
    expect(rows[0]?.value).toBeUndefined();
    expect(rows[1]?.label).toBe("Tổng tồn kho");
    expect(rows[1]?.value).toBe("1.200 sản phẩm");
    expect(rows[2]?.label).toBe("Tổng giá trị tồn");
    expect(rows[2]?.value).toBe("4.500.000 ₫");
  });

  it("hết hàng vẫn hiện số 0 của cả hai dòng", () => {
    const rows = buildGarageStockTabTooltipRows("OUT_OF_STOCK", 0, 0, t) ?? [];
    expect(rows[1]?.value).toBe("0 sản phẩm");
    expect(rows[2]?.value).toBe("0 ₫");
  });

  it("tồn âm không có số liệu nên không có tooltip", () => {
    expect(
      buildGarageStockTabTooltipRows("NEGATIVE", -5, -10, t),
    ).toBeUndefined();
  });
});
