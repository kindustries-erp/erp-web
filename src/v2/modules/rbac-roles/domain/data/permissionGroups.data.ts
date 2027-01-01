import { V2ErpResource } from "@/v2/shared/types";

export interface PermissionGroupDef {
  groupKey: string;
  /** Nhãn dự phòng; nhãn chính ở `v2.rbacRoles.groups.<groupKey>`. */
  label: string;
  resources: V2ErpResource[];
}

/**
 * Nhóm tài nguyên trên ma trận phân quyền, xếp theo thứ tự menu. API thêm tài nguyên mới
 * (`available-resources.data.ts`) thì thêm vào đây; thiếu thì tài nguyên rơi vào "Tài nguyên khác".
 */
export const PERMISSION_GROUPS: PermissionGroupDef[] = [
  {
    groupKey: "overview",
    label: "Tổng quan",
    resources: [V2ErpResource.DASHBOARD],
  },
  {
    groupKey: "sales",
    label: "Bán hàng",
    resources: [
      V2ErpResource.SALES_ORDERS,
      V2ErpResource.SALES_REPORTS,
      V2ErpResource.BUSINESS_PARTNERS,
    ],
  },
  {
    groupKey: "purchasing",
    label: "Mua hàng",
    resources: [
      V2ErpResource.PURCHASE_REQUESTS,
      V2ErpResource.PURCHASE_ORDERS,
      V2ErpResource.PROCUREMENT_REQUESTS,
      V2ErpResource.PROCUREMENT_ORDERS,
      V2ErpResource.PURCHASING_REPORTS,
    ],
  },
  {
    groupKey: "inventory",
    label: "Kho & Tồn kho",
    resources: [
      V2ErpResource.INVENTORY_ITEMS,
      V2ErpResource.INVENTORY_VOUCHERS,
      V2ErpResource.GOODS_RECEIPTS,
      V2ErpResource.GOODS_ISSUES,
      V2ErpResource.INVENTORY_ADJUSTMENTS,
    ],
  },
  {
    groupKey: "manufacturing",
    label: "Sản xuất & BOM",
    resources: [V2ErpResource.BOM, V2ErpResource.PRODUCTION],
  },
  {
    groupKey: "accounting",
    label: "Kế toán & Dòng tiền",
    resources: [
      V2ErpResource.INVOICES,
      V2ErpResource.INVOICE_DEBTS,
      V2ErpResource.BANK_STATEMENTS,
      V2ErpResource.CASH_STATEMENTS,
      V2ErpResource.JOURNAL_ENTRIES,
      V2ErpResource.FIXED_ASSETS,
      V2ErpResource.ACCOUNTING_CONFIGS,
    ],
  },
  {
    groupKey: "garage",
    label: "Garage & Dịch vụ",
    resources: [
      V2ErpResource.GARAGE,
      V2ErpResource.GARAGE_WORKSHOP,
      V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
      V2ErpResource.GARAGE_VEHICLE_CHECK_TEMPLATES,
      V2ErpResource.GARAGE_CUSTOMERS,
      V2ErpResource.GARAGE_CUSTOMER_CARE,
      V2ErpResource.GARAGE_DEBTS,
      V2ErpResource.GARAGE_CASHFLOW,
      V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
      V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
      V2ErpResource.GARAGE_GOODS_RECEIPTS,
      V2ErpResource.GARAGE_STOCK_RECEIPTS,
      V2ErpResource.GARAGE_STOCK_ISSUES,
      V2ErpResource.GARAGE_STOCK_ADJUSTMENTS,
      V2ErpResource.GARAGE_STOCK_TRANSFERS,
      V2ErpResource.GARAGE_WAREHOUSES,
      V2ErpResource.GARAGE_STOCK_VOUCHERS,
      V2ErpResource.GARAGE_STOCK_LEDGER,
      V2ErpResource.GARAGE_INVOICE_STOCK,
      V2ErpResource.GARAGE_ITEMS,
      V2ErpResource.AI_HUB_GARAGE,
    ],
  },
  {
    groupKey: "vinfast",
    label: "VinFast & Xe cộ",
    resources: [V2ErpResource.VINFAST, V2ErpResource.VEHICLES],
  },
  {
    groupKey: "system",
    label: "Quản trị & Hệ thống",
    resources: [
      V2ErpResource.EMPLOYEES,
      V2ErpResource.ATTENDANCE,
      V2ErpResource.PAYROLL,
      V2ErpResource.SOCIAL_INSURANCE,
      V2ErpResource.ATTACHMENTS,
      V2ErpResource.CALENDAR_EVENTS,
      V2ErpResource.COMPANY_PROFILE,
      V2ErpResource.SYS_TAGS,
      V2ErpResource.ACTIVITY_LOGS,
      V2ErpResource.ADMIN_USERS,
      V2ErpResource.EMAIL_INGEST,
      V2ErpResource.AI_HUB_GATEWAY,
    ],
  },
];
