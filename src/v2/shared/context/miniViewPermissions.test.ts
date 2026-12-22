import { beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  canOpenMiniViewDoc,
  canReadMiniViewDoc,
  canUpdateMiniViewDoc,
  getMiniViewPermissionRequirement,
} from "./miniViewPermissions";

describe("miniViewPermissions", () => {
  beforeEach(() => {
    useAuthStore.setState({ effectivePermissions: [] });
  });

  it("maps every domain docType to its V2ErpResource", () => {
    expect(getMiniViewPermissionRequirement("garage_case")).toEqual({
      collection: V2ErpResource.GARAGE,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("invoice")).toEqual({
      collection: V2ErpResource.INVOICES,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("cashflow_voucher")).toEqual({
      collection: V2ErpResource.GARAGE_CASHFLOW,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("cashflow_management")).toEqual([
      { collection: V2ErpResource.BANK_STATEMENTS, action: V2ErpAction.READ },
      { collection: V2ErpResource.CASH_STATEMENTS, action: V2ErpAction.READ },
    ]);
    expect(getMiniViewPermissionRequirement("procurement_request")).toEqual({
      collection: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("procurement_order")).toEqual({
      collection: V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("purchase_order")).toEqual({
      collection: V2ErpResource.PURCHASE_ORDERS,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("sales_order")).toEqual({
      collection: V2ErpResource.SALES_ORDERS,
      action: V2ErpAction.READ,
    });
    expect(getMiniViewPermissionRequirement("generic")).toBeUndefined();
  });

  it("denies read/update when user lacks permission and allows when granted", () => {
    expect(canReadMiniViewDoc("garage_case")).toBe(false);
    expect(canUpdateMiniViewDoc("garage_case")).toBe(false);

    useAuthStore.setState({
      effectivePermissions: [
        { collection: V2ErpResource.GARAGE, actions: ["read"] },
      ],
    });
    expect(canReadMiniViewDoc("garage_case")).toBe(true);
    expect(canUpdateMiniViewDoc("garage_case")).toBe(false);
    expect(canReadMiniViewDoc("invoice")).toBe(false);

    useAuthStore.setState({
      effectivePermissions: [{ collection: "*", actions: ["*"] }],
    });
    expect(canReadMiniViewDoc("invoice")).toBe(true);
    expect(canUpdateMiniViewDoc("invoice")).toBe(true);
  });

  it("chứng từ kho Garage cần thêm quyền xem chi tiết đúng loại phiếu", () => {
    useAuthStore.setState({
      effectivePermissions: [
        { collection: V2ErpResource.GARAGE_STOCK_VOUCHERS, actions: ["read"] },
      ],
    });
    expect(canOpenMiniViewDoc("garage_stock_voucher", "ADJUSTMENT")).toBe(
      false,
    );
    expect(canOpenMiniViewDoc("garage_stock_voucher", "OTHER_RECEIPT")).toBe(
      false,
    );
    // Phiếu mua hàng dùng quyền của core goods-receipts, không thêm yêu cầu ở đây
    expect(canOpenMiniViewDoc("garage_stock_voucher", "PURCHASE_RECEIPT")).toBe(
      true,
    );

    useAuthStore.setState({
      effectivePermissions: [
        { collection: V2ErpResource.GARAGE_STOCK_VOUCHERS, actions: ["read"] },
        {
          collection: V2ErpResource.GARAGE_STOCK_ADJUSTMENTS,
          actions: ["read"],
        },
      ],
    });
    expect(canOpenMiniViewDoc("garage_stock_voucher", "ADJUSTMENT")).toBe(true);
    expect(canOpenMiniViewDoc("garage_stock_voucher", "OTHER_RECEIPT")).toBe(
      false,
    );
    // Loại chứng từ khác không bị ảnh hưởng bởi tabKey
    expect(canOpenMiniViewDoc("garage_case", "ADJUSTMENT")).toBe(false);
  });
});
