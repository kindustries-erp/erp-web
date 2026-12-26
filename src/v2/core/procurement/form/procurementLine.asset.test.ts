import { describe, expect, it } from "vitest";
import {
  emptyAssetLine,
  lineKindOf,
  patchOfLineKind,
  validateAssetLines,
} from "./procurementLine.asset";
import {
  procurementLineFromDetail,
  toOrderLinePayload,
} from "./procurementLine.form";
import { emptyOrderForm, validateOrderForm } from "./procurementOrder.form";

const line = (lineType: "ASSET" | "ASSET_COST", qty = "1") => ({
  ...emptyAssetLine(),
  lineType,
  qty,
  itemName: "Máy nén khí",
});

describe("dòng tài sản của đơn mua", () => {
  it("dòng mới là tài sản cố định, đổi loại thì bỏ nhóm cũ", () => {
    const first = { ...emptyAssetLine(), assetCategoryId: "c1" };
    expect(lineKindOf(first)).toBe("FIXED_ASSET");
    const tool = { ...first, ...patchOfLineKind("TOOL") };
    expect(tool).toMatchObject({
      lineType: "ASSET",
      assetClass: "TOOL",
      assetCategoryId: null,
    });
    expect(lineKindOf({ ...first, ...patchOfLineKind("ASSET_COST") })).toBe(
      "ASSET_COST",
    );
  });

  it("chặn số lượng lẻ và chi phí kèm theo không có tài sản", () => {
    expect(validateAssetLines([line("ASSET", "1.5")])).toBe("assetQty");
    expect(validateAssetLines([line("ASSET_COST")])).toBe("assetCost");
    expect(validateAssetLines([line("ASSET"), line("ASSET_COST")])).toBeNull();
    const form = {
      ...emptyOrderForm("2027-01-05"),
      branchId: "b1",
      lines: [line("ASSET", "1.5")],
    };
    expect(validateOrderForm(form).lines).toBe("assetQty");
  });

  it("gửi và đọc lại loại, nhóm tài sản; dòng thường không gửi trường tài sản", () => {
    const payload = toOrderLinePayload({
      ...line("ASSET", "5"),
      assetCategoryId: "c1",
    });
    expect(payload).toMatchObject({
      lineType: "ASSET",
      assetClass: "FIXED_ASSET",
      assetCategoryId: "c1",
      qtyOrdered: 5,
    });
    expect(
      procurementLineFromDetail({
        id: "l1",
        lineType: "ASSET",
        assetClass: "TOOL",
        assetCategoryId: "c2",
        qtyOrdered: 2,
      }),
    ).toMatchObject({ assetClass: "TOOL", assetCategoryId: "c2", qty: "2" });
    expect(
      toOrderLinePayload({ ...line("ASSET_COST"), assetClass: null }),
    ).not.toHaveProperty("assetClass");
  });
});
