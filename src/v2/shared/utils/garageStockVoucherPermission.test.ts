import { describe, expect, it } from "vitest";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { getGarageStockVoucherDetailRequirement } from "./garageStockVoucherPermission";

describe("getGarageStockVoucherDetailRequirement", () => {
  it.each([
    ["OTHER_RECEIPT", V2ErpResource.GARAGE_STOCK_RECEIPTS],
    ["ISSUE", V2ErpResource.GARAGE_STOCK_ISSUES],
    ["ADJUSTMENT", V2ErpResource.GARAGE_STOCK_ADJUSTMENTS],
    ["TRANSFER", V2ErpResource.GARAGE_STOCK_TRANSFERS],
  ])("%s đòi quyền read của đúng resource", (type, collection) => {
    expect(getGarageStockVoucherDetailRequirement(type)).toEqual({
      collection,
      action: V2ErpAction.READ,
    });
  });

  it("không đòi thêm quyền cho phiếu mua hàng, loại lạ hoặc thiếu loại", () => {
    expect(getGarageStockVoucherDetailRequirement("PURCHASE_RECEIPT")).toBe(
      undefined,
    );
    expect(getGarageStockVoucherDetailRequirement("UNKNOWN")).toBe(undefined);
    expect(getGarageStockVoucherDetailRequirement(undefined)).toBe(undefined);
  });
});
