export type PageKey =
  | "opex"
  | "dashboard"
  | "loans"
  | "spreadsheet-personal"
  | "cashflow-legacy"
  | "cashflow-vouchers"
  | "cash-fund"
  | "bank-deposit"
  | "file-attachments"
  | "approvals"
  | "email-inbox"
  | "settings-cash-fund"
  | "settings-bank"
  | "settings-accounts"
  | "posting-rules-finance"
  | "journal-entries-finance"
  | "financial-statements-finance"
  | "procurement-orders-erp"
  | "fixed-assets-finance"
  | "invoice-debts-finance"
  | "receivables"
  | "payables"
  | "invoice-debts"
  | "ledger"
  | "journal"
  | "journal-entry"
  | "employees"
  | "departments"
  | "positions"
  | "customers"
  | "purchasing"
  | "operating-expenses"
  | "erp-inventory-stock"
  | "erp-inventory-tracking"
  | "erp-inventory-tracking-parts"
  | "erp-inventory-tracking-lot"
  | "erp-inventory-tracking-custom"
  | "erp-inventory-vouchers"
  | "suppliers"
  | "activity-log"
  | "partners"
  | "permissions"
  | "e-invoice"
  | "workflow"
  | "settings-branch"
  | "mfg-items"
  | "mfg-purchase-orders"
  | "mfg-vehicles"
  | "erp-bom"
  | "erp-production"
  | "erp-sales-orders"
  | "sales-report-dashboard"
  | "erp-goods-issues"
  | "erp-inventory-items"
  | "erp-inventory-uom"
  | "erp-inventory-item-types"
  | "erp-suppliers"
  | "erp-customers"
  | "employees-management"
  | "attendance-management"
  | "payroll-finance"
  | "social-insurance-finance"
  | "my-payslips"
  | "users-management"
  | "erp-activity-logs"
  | "permission"
  | "erp-permissions-core"
  | "sys-tags"
  | "erp-invoices"
  | "erp-invoices-in"
  | "erp-invoices-out"
  | "erp-invoices-draft"
  | "invoice-dashboard"
  | "purchasing-report-dashboard"
  | "bank-statement"
  | "cash-statement"
  | "garage-dashboard"
  | "garage-cases-legacy"
  | "cases-garage"
  | "garage-stock-vouchers"
  | "garage-stock-balances"
  | "garage-items"
  | "garage-procurement"
  | "garage-opex-legacy"
  | "garage-opex"
  | "vehicle-check-settings"
  | "vat-rate-settings"
  | "garage-customer-profiles"
  | "garage-customer-care"
  | "garage-customers"
  | "garage-partners"
  | "garage-debts-legacy"
  | "cashflow-garage"
  | "cashflow-management"
  | "garage-cashflow-legacy"
  | "erp-finished-goods"
  | "after-sales"
  | "vinfast-parts"
  | "vinfast-parts-dashboard"
  | "vinfast-parts-oto"
  | "vinfast-parts-xemay"
  | "vinfast-parts-stock"
  | "vinfast-parts-oto-stock"
  | "vinfast-parts-xemay-stock"
  | "inventory-dashboard"
  | "custom-fields"
  | "customers-v2"
  | "suppliers-v2"
  | "invoices-finance"
  | "audit-logs-v2"
  | "admin-dashboard-v2"
  | "home"
  | "workflow";
export type TxSource = "cash-fund" | "bank-deposit";

export interface Transaction {
  id: number;
  date: string;
  code: string;
  type: "thu" | "chi";
  loai: string;
  doituong: string;
  mst: string;
  diachi: string;
  dienGiai: string;
  amount: number;
  tknNo: string;
  tknCo: string;
  nguoiLap: string;
  nguoiDuyet: string;
  trangThai: "da-duyet" | "cho-duyet";
  nguonQuy: string;
}

export interface Quy {
  ma: string;
  ten: string;
  tk: string;
  ptr: string;
  isDefault: boolean;
  active: boolean;
}

export interface NganHang {
  bank: string;
  stk: string;
  chu: string;
  cn: string;
  tk: string;
  loai: string;
  isDefault: boolean;
  active: boolean;
}

export interface TaiKhoan {
  so: string;
  ten: string;
  loai: string;
  cha: string;
  chuan: string;
  active: boolean;
}

export interface PaginationState {
  page: number;
  size: number;
}

export type PanelContent =
  | { kind: "newTx"; txType: "thu" | "chi"; src: TxSource }
  | { kind: "detail"; src: TxSource; id: number };

export interface TabInfo {
  labelKey: string;
  closable: boolean;
}

export interface SectionRoot {
  labelKey: string;
  group: string;
}

export interface TabInstance {
  instanceId: string; // e.g. "erp-invoices-in" or "erp-invoices-in__2"
  pageKey: PageKey;
  instanceIndex: 1 | 2;
  customLabel?: string;
  url?: string;
  search?: string;
  pinned?: boolean;
  /** Mốc thời gian (ms) tab được dùng lần cuối; dữ liệu cũ có thể chưa có */
  lastActiveAt?: number;
}

export * from "./customFields";
export * from "./customFieldSchemas";
