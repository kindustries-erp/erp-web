import { describe, expect, it } from "vitest";
import { hasV2Permission } from "@/v2/shared/utils/v2PermissionCheck";
import { V2ErpResource } from "@/v2/shared/types";
import { getVoucherDetailRequirement } from "./garageStockVoucherDetailPermission";

const readOnly = (collection: V2ErpResource) => [
  { collection, actions: ["read"] },
];

describe("getVoucherDetailRequirement", () => {
  it("không thêm yêu cầu cho phiếu nhập mua hàng và loại lạ", () => {
    expect(getVoucherDetailRequirement("PURCHASE_RECEIPT")).toBeUndefined();
    expect(getVoucherDetailRequirement("UNKNOWN")).toBeUndefined();
  });

  it.each([
    ["OTHER_RECEIPT", V2ErpResource.GARAGE_STOCK_RECEIPTS],
    ["ISSUE", V2ErpResource.GARAGE_STOCK_ISSUES],
    ["ADJUSTMENT", V2ErpResource.GARAGE_STOCK_ADJUSTMENTS],
    ["TRANSFER", V2ErpResource.GARAGE_STOCK_TRANSFERS],
  ])("%s chỉ mở được khi có quyền read của đúng resource", (type, resource) => {
    const requirement = getVoucherDetailRequirement(type);
    expect(hasV2Permission(readOnly(resource), requirement)).toBe(true);
    // Chỉ có quyền xem danh sách chứng từ gộp thì chưa đủ
    expect(
      hasV2Permission(
        readOnly(V2ErpResource.GARAGE_STOCK_VOUCHERS),
        requirement,
      ),
    ).toBe(false);
  });

  it("quyền của loại này không mở được loại khác", () => {
    const adjustment = getVoucherDetailRequirement("ADJUSTMENT");
    expect(
      hasV2Permission(
        readOnly(V2ErpResource.GARAGE_STOCK_RECEIPTS),
        adjustment,
      ),
    ).toBe(false);
  });
});
