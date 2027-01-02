import { V2ErpResource as R } from "@/v2/shared/types";
import type { RoleTemplate } from "../rules/roleTemplate";
import { PERMISSION_GROUPS } from "./permissionGroups.data";

const groupOf = (key: string): R[] =>
  PERMISSION_GROUPS.find((group) => group.groupKey === key)?.resources ?? [];

/** Phần quản trị kỹ thuật: không mẫu nào được cấp. */
const TECHNICAL: ReadonlySet<R> = new Set([
  R.ADMIN_USERS,
  R.EMAIL_INGEST,
  R.AI_HUB_GATEWAY,
]);
const ALL_BUSINESS = PERMISSION_GROUPS.flatMap(
  (group) => group.resources,
).filter((resource) => !TECHNICAL.has(resource));

/** HCNS lập và chốt công, lập lương và BHXH; chốt lương thuộc người duyệt (Giám đốc, Quản lý, Kế toán trưởng). */
const HR_GRANTS: RoleTemplate["grants"] = {
  write: [
    R.EMPLOYEES,
    R.ATTENDANCE,
    R.PAYROLL,
    R.SOCIAL_INSURANCE,
    R.CALENDAR_EVENTS,
    R.ATTACHMENTS,
  ],
  approve: [R.ATTENDANCE],
};

/**
 * Vai trò mẫu của một doanh nghiệp, chỉ dùng để điền sẵn ma trận khi thêm vai trò; không ghi vào DB.
 * Tên và mô tả: `v2.rbacRoles.templates.<key>`. Không mẫu nào có quyền quản trị, `manage` hay `purge`.
 */
export const ROLE_TEMPLATES: RoleTemplate[] = [
  {
    key: "director",
    group: "executive",
    grants: {
      read: ALL_BUSINESS,
      approve: [
        R.PROCUREMENT_REQUESTS,
        R.PROCUREMENT_ORDERS,
        R.GARAGE_PROCUREMENT_REQUESTS,
        R.GARAGE_PROCUREMENT_ORDERS,
        R.JOURNAL_ENTRIES,
        R.FIXED_ASSETS,
        R.PAYROLL,
      ],
    },
  },
  {
    key: "branchManager",
    group: "executive",
    grants: {
      read: [
        R.DASHBOARD,
        R.EMPLOYEES,
        R.ATTENDANCE,
        R.PAYROLL,
        R.SOCIAL_INSURANCE,
        R.INVOICES,
        R.INVOICE_DEBTS,
        R.BANK_STATEMENTS,
        R.CASH_STATEMENTS,
        R.JOURNAL_ENTRIES,
        R.FIXED_ASSETS,
        R.ATTACHMENTS,
        R.CALENDAR_EVENTS,
      ],
      approve: [
        R.PROCUREMENT_REQUESTS,
        R.PROCUREMENT_ORDERS,
        R.ATTENDANCE,
        R.PAYROLL,
      ],
    },
  },
  {
    key: "chiefAccountant",
    group: "accounting",
    grants: {
      read: [
        R.DASHBOARD,
        R.PROCUREMENT_ORDERS,
        R.PURCHASE_ORDERS,
        R.SALES_ORDERS,
        R.SALES_REPORTS,
        R.PURCHASING_REPORTS,
      ],
      write: [
        R.PAYROLL,
        R.SOCIAL_INSURANCE,
        R.BUSINESS_PARTNERS,
        R.ATTACHMENTS,
      ],
      full: [
        R.INVOICES,
        R.INVOICE_DEBTS,
        R.BANK_STATEMENTS,
        R.CASH_STATEMENTS,
        R.JOURNAL_ENTRIES,
        R.FIXED_ASSETS,
        R.ACCOUNTING_CONFIGS,
      ],
      approve: [R.JOURNAL_ENTRIES, R.FIXED_ASSETS, R.PAYROLL],
    },
  },
  {
    key: "accountant",
    group: "accounting",
    grants: {
      read: [R.ACCOUNTING_CONFIGS, R.PROCUREMENT_ORDERS],
      write: [
        R.INVOICES,
        R.INVOICE_DEBTS,
        R.BANK_STATEMENTS,
        R.CASH_STATEMENTS,
        R.JOURNAL_ENTRIES,
        R.FIXED_ASSETS,
        R.BUSINESS_PARTNERS,
        R.ATTACHMENTS,
      ],
    },
  },
  {
    key: "cashier",
    group: "accounting",
    grants: { read: [R.BANK_STATEMENTS], write: [R.CASH_STATEMENTS] },
  },
  {
    key: "salesStaff",
    group: "trading",
    grants: {
      read: [R.SALES_REPORTS, R.INVENTORY_ITEMS],
      write: [R.SALES_ORDERS, R.BUSINESS_PARTNERS],
    },
  },
  {
    key: "purchasingStaff",
    group: "trading",
    grants: {
      read: [R.PURCHASING_REPORTS, R.INVENTORY_ITEMS],
      write: [
        R.PURCHASE_REQUESTS,
        R.PURCHASE_ORDERS,
        R.PROCUREMENT_REQUESTS,
        R.PROCUREMENT_ORDERS,
        R.BUSINESS_PARTNERS,
      ],
    },
  },
  {
    key: "storekeeper",
    group: "operations",
    grants: {
      read: [R.PURCHASE_ORDERS, R.PROCUREMENT_ORDERS],
      write: [
        R.INVENTORY_ITEMS,
        R.INVENTORY_VOUCHERS,
        R.GOODS_RECEIPTS,
        R.GOODS_ISSUES,
        R.INVENTORY_ADJUSTMENTS,
      ],
    },
  },
  {
    key: "productionManager",
    group: "operations",
    grants: {
      read: [R.INVENTORY_ITEMS, R.INVENTORY_VOUCHERS],
      write: [R.BOM, R.PRODUCTION],
    },
  },
  {
    key: "garageManager",
    group: "garage",
    grants: {
      full: groupOf("garage"),
      approve: [R.GARAGE_PROCUREMENT_REQUESTS, R.GARAGE_PROCUREMENT_ORDERS],
    },
  },
  {
    key: "serviceAdvisor",
    group: "garage",
    grants: {
      read: [
        R.GARAGE_WORKSHOP,
        R.GARAGE_VEHICLE_CHECK_TEMPLATES,
        R.GARAGE_DEBTS,
        R.GARAGE_ITEMS,
        R.GARAGE_STOCK_LEDGER,
      ],
      write: [
        R.GARAGE,
        R.GARAGE_VEHICLE_RECEPTIONS,
        R.GARAGE_CUSTOMERS,
        R.GARAGE_CUSTOMER_CARE,
      ],
    },
  },
  {
    key: "technician",
    group: "garage",
    grants: {
      read: [R.GARAGE, R.GARAGE_VEHICLE_RECEPTIONS, R.GARAGE_WORKSHOP],
      update: [R.GARAGE_WORKSHOP],
    },
  },
  {
    key: "garageStorekeeper",
    group: "garage",
    grants: {
      read: [
        R.GARAGE_WAREHOUSES,
        R.GARAGE_STOCK_VOUCHERS,
        R.GARAGE_STOCK_LEDGER,
        R.GARAGE_PROCUREMENT_ORDERS,
      ],
      write: [
        R.GARAGE_STOCK_RECEIPTS,
        R.GARAGE_STOCK_ISSUES,
        R.GARAGE_STOCK_ADJUSTMENTS,
        R.GARAGE_STOCK_TRANSFERS,
        R.GARAGE_ITEMS,
      ],
    },
  },
  { key: "hrStaff", group: "administration", grants: HR_GRANTS },
  {
    key: "hrBranchStaff",
    group: "administration",
    branchRequired: true,
    grants: HR_GRANTS,
  },
  {
    key: "auditor",
    group: "control",
    grants: {
      read: [
        R.DASHBOARD,
        R.SALES_ORDERS,
        R.SALES_REPORTS,
        R.BUSINESS_PARTNERS,
        R.PURCHASE_REQUESTS,
        R.PURCHASE_ORDERS,
        R.PROCUREMENT_REQUESTS,
        R.PROCUREMENT_ORDERS,
        R.PURCHASING_REPORTS,
        R.INVENTORY_ITEMS,
        R.INVENTORY_VOUCHERS,
        R.GOODS_RECEIPTS,
        R.GOODS_ISSUES,
        R.INVENTORY_ADJUSTMENTS,
        R.INVOICES,
        R.INVOICE_DEBTS,
        R.BANK_STATEMENTS,
        R.CASH_STATEMENTS,
        R.JOURNAL_ENTRIES,
        R.FIXED_ASSETS,
        R.ACCOUNTING_CONFIGS,
        R.ATTACHMENTS,
      ],
    },
  },
];
