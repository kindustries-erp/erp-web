import type { WorkflowCanvasTone } from "@/v2/core/workflow";

/** Thứ tự cột của sơ đồ; tên cột ở `v2.home.columns.*`. */
export const HOME_COLUMNS = [
  "setup",
  "request",
  "process",
  "result",
  "report",
] as const;

type ColumnId = (typeof HOME_COLUMNS)[number];

/** Vị trí một thẻ trong phân hệ. `id` là id mục menu. */
export interface HomeCardDef {
  id: string;
  column: ColumnId;
  /** Hàng trong phân hệ, đếm từ 0. */
  row?: number;
  /** Mục menu bản v2 của cùng chức năng. Mục `adminOnly` chỉ dẫn admin tới; còn lại thì mọi người. */
  v2Id?: string;
}

/** Một phân hệ; `id` là id section của menu, tên phân hệ lấy từ menu. */
export interface HomeLaneDef {
  id: string;
  tone: WorkflowCanvasTone;
  cards: HomeCardDef[];
}

/**
 * Bố cục trang chủ. Thêm hoặc bỏ mục trong `V2_SHELL_SECTIONS` thì sửa ở đây;
 * `homeCanvas.spec.ts` báo lỗi khi hai bên lệch nhau.
 */
export const HOME_LANES: HomeLaneDef[] = [
  {
    id: "sec-sales",
    tone: "green",
    cards: [
      { id: "erp-customers", v2Id: "customers-v2", column: "setup" },
      { id: "erp-sales-orders", column: "request" },
      { id: "after-sales", column: "result" },
      { id: "sales-report-dashboard", column: "report" },
    ],
  },
  {
    id: "sec-purchasing",
    tone: "orange",
    cards: [
      { id: "erp-suppliers", v2Id: "suppliers-v2", column: "setup" },
      { id: "purchasing", column: "request" },
      { id: "procurement-orders-erp", column: "process" },
      { id: "purchasing-report-dashboard", column: "report" },
    ],
  },
  {
    id: "sec-inventory",
    tone: "teal",
    cards: [
      { id: "erp-inventory-vouchers", column: "process" },
      { id: "erp-inventory-stock", column: "result" },
      { id: "inventory-dashboard", column: "report" },
      { id: "erp-inventory-tracking", column: "report", row: 1 },
    ],
  },
  {
    id: "sec-manufacturing",
    tone: "gold",
    cards: [
      { id: "erp-bom", column: "setup" },
      { id: "erp-production", column: "process" },
      { id: "erp-finished-goods", column: "result" },
    ],
  },
  {
    id: "sec-accounting",
    tone: "violet",
    cards: [
      { id: "settings-accounts", column: "setup" },
      { id: "erp-invoices", v2Id: "invoices-finance", column: "request" },
      { id: "cashflow-management", column: "process" },
      { id: "invoice-debts", column: "result" },
      { id: "opex", column: "report" },
      { id: "fixed-assets-finance", column: "process", row: 1 },
      { id: "posting-rules-finance", column: "setup", row: 1 },
      {
        id: "journal-entries-finance",
        column: "result",
        row: 1,
      },
      { id: "financial-statements-finance", column: "report", row: 1 },
    ],
  },
  {
    id: "sec-admin",
    tone: "slate",
    cards: [
      { id: "employees-management", column: "setup" },
      { id: "attendance-management", column: "setup", row: 1 },
      { id: "payroll-finance", column: "setup", row: 2 },
      { id: "social-insurance-finance", column: "setup", row: 3 },
      { id: "file-attachments", column: "request" },
      { id: "approvals", column: "process" },
      { id: "admin-dashboard-v2", column: "report" },
    ],
  },
  {
    id: "sec-garage",
    tone: "rose",
    cards: [
      { id: "garage-customer-profiles", column: "setup" },
      { id: "cases-garage", column: "request" },
      { id: "cashflow-garage", column: "process" },
      { id: "garage-debts-legacy", column: "result" },
      { id: "garage-customer-care", column: "report" },
      { id: "garage-items", column: "setup", row: 1 },
      { id: "garage-procurement", column: "request", row: 1 },
      { id: "garage-stock-vouchers", column: "process", row: 1 },
      { id: "garage-stock-balances", column: "result", row: 1 },
      { id: "garage-opex", column: "report", row: 1 },
    ],
  },
  {
    id: "sec-vinfast",
    tone: "teal",
    cards: [{ id: "vinfast-parts-stock", column: "result" }],
  },
  {
    id: "sec-personal",
    tone: "gold",
    cards: [
      { id: "loans", column: "request" },
      { id: "spreadsheet-personal", column: "process" },
      { id: "my-payslips", column: "result" },
    ],
  },
  {
    id: "sec-settings",
    tone: "slate",
    cards: [
      { id: "settings-branch", column: "setup" },
      { id: "settings-bank", column: "request" },
      { id: "settings-cash-fund", column: "process" },
      { id: "sys-tags", column: "result" },
      { id: "custom-fields", column: "report" },
      { id: "users-management", column: "setup", row: 1 },
      { id: "permission", column: "request", row: 1 },
      { id: "vehicle-check-settings", column: "process", row: 1 },
      { id: "vat-rate-settings", column: "setup", row: 2 },
      { id: "email-inbox", column: "result", row: 1 },
      {
        id: "erp-activity-logs",
        v2Id: "audit-logs-v2",
        column: "report",
        row: 1,
      },
    ],
  },
];
