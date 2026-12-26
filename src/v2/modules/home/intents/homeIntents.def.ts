import type { HomeIntentDef } from "./homeIntent.type";

const ACCOUNTING = ["accounting"];
const GARAGE = ["garage"];
const BOTH = ["accounting", "garage"];
const INVOICES = { id: "erp-invoices", v2Id: "invoices-finance" };
const STATEMENTS = { id: "cashflow-management", tab: "bank" };
const JOURNAL_PENDING = { id: "journal-entries-finance", tab: "pending" };
const GARAGE_REQUESTS = { id: "garage-procurement", tab: "requests" };

/** Thứ tự ở đây là thứ tự hiện trên trang. Nội dung ở `accounting.vi.data.ts` và `.en.data.ts`. */
export const HOME_INTENT_DEFS: readonly HomeIntentDef[] = [
  {
    id: "payment-request",
    groups: BOTH,
    status: "partial",
    targets: [GARAGE_REQUESTS],
  },
  {
    id: "approve-pending",
    groups: ACCOUNTING,
    status: "available",
    targets: [{ id: "approvals" }],
  },
  {
    id: "stock-in-out",
    groups: BOTH,
    status: "available",
    targets: [
      { id: "garage-stock-vouchers" },
      { id: "erp-inventory-vouchers" },
    ],
  },
  { id: "accrual", groups: ACCOUNTING, status: "missing", targets: [] },
  {
    id: "fix-journal",
    groups: ACCOUNTING,
    status: "available",
    targets: [JOURNAL_PENDING],
  },
  {
    id: "import-statement",
    groups: ACCOUNTING,
    status: "available",
    targets: [STATEMENTS],
  },
  {
    id: "get-invoices",
    groups: ACCOUNTING,
    status: "available",
    targets: [INVOICES],
  },
  {
    id: "match-payment",
    groups: ACCOUNTING,
    status: "available",
    targets: [STATEMENTS, INVOICES],
  },
  {
    id: "post-journal",
    groups: ACCOUNTING,
    status: "available",
    targets: [JOURNAL_PENDING],
  },
  {
    id: "view-reports",
    groups: ACCOUNTING,
    status: "available",
    targets: [
      { id: "financial-statements-finance" },
      { id: "financial-statements-finance", tab: "b03" },
    ],
  },
  {
    id: "add-account",
    groups: ACCOUNTING,
    status: "available",
    targets: [{ id: "settings-accounts" }],
  },
  {
    id: "add-posting-rule",
    groups: ACCOUNTING,
    status: "available",
    targets: [{ id: "posting-rules-finance" }],
  },
  { id: "opening-balance", groups: ACCOUNTING, status: "missing", targets: [] },
  { id: "close-period", groups: ACCOUNTING, status: "missing", targets: [] },
  {
    id: "garage-receive-car",
    groups: GARAGE,
    status: "available",
    targets: [{ id: "cases-garage" }],
  },
  {
    id: "garage-collect-payment",
    groups: GARAGE,
    status: "available",
    targets: [{ id: "cashflow-garage" }],
  },
  {
    id: "garage-check-stock",
    groups: GARAGE,
    status: "available",
    targets: [{ id: "garage-stock-balances" }],
  },
  {
    id: "garage-customer-care",
    groups: GARAGE,
    status: "available",
    targets: [{ id: "garage-customer-care" }],
  },
];
