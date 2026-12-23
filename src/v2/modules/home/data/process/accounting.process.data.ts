import type { SectionProcessDef } from "./sectionProcess.type";

/**
 * Quy trình phân hệ Kế toán. Thêm hoặc bỏ mục trong `sec-accounting` của
 * `V2_SHELL_SECTIONS` thì sửa ở đây; `accountingProcess.spec.ts` báo lỗi khi lệch.
 * Một trang có thể nằm ở hai bước với tab hoặc mục đích khác nhau.
 */
export const ACCOUNTING_PROCESS: SectionProcessDef = {
  group: "accounting",
  sectionId: "sec-accounting",
  steps: [
    {
      id: "documents",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-v2" },
        { id: "cashflow-management", tab: "bank" },
      ],
    },
    {
      id: "classify",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-v2" },
        { id: "cashflow-management", tab: "bank" },
      ],
    },
    {
      id: "netoff",
      status: "available",
      cards: [{ id: "invoice-debts" }],
    },
    {
      id: "posting",
      status: "available",
      cards: [
        { id: "journal-entries-finance", tab: "pending" },
        { id: "opex" },
        { id: "approvals" },
      ],
    },
    {
      id: "reports",
      status: "available",
      cards: [
        { id: "financial-statements-finance" },
        { id: "cashflow-management", tab: "b03" },
      ],
    },
    { id: "closing", status: "missing", cards: [] },
  ],
  setup: [
    { id: "settings-accounts" },
    { id: "posting-rules-finance" },
    { id: "settings-bank" },
    { id: "settings-cash-fund" },
  ],
  legacy: [{ id: "cashflow-legacy" }, { id: "journal-entry" }],
};
