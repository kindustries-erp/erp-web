import type { SectionProcessDef } from "./sectionProcess.type";

/**
 * Quy trình phân hệ Kế toán. Thêm hoặc bỏ mục trong `sec-accounting` của
 * `V2_SHELL_SECTIONS` thì sửa ở đây; `accountingProcess.spec.ts` báo lỗi khi lệch.
 * Một trang có thể nằm ở hai bước với tab hoặc mục đích khác nhau. Trang nhiều tab tách
 * thành mỗi tab một thẻ ở bước mà tab đó phục vụ (tab phải có trong `PAGE_TABS`).
 */
export const ACCOUNTING_PROCESS: SectionProcessDef = {
  group: "accounting",
  sectionId: "sec-accounting",
  steps: [
    {
      id: "documents",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-finance", tab: "in" },
        { id: "erp-invoices", v2Id: "invoices-finance", tab: "out" },
        { id: "cashflow-management", tab: "bank" },
        { id: "cashflow-management", tab: "cash" },
      ],
    },
    {
      id: "classify",
      status: "available",
      cards: [
        { id: "erp-invoices", v2Id: "invoices-finance" },
        { id: "cashflow-management", tab: "bank" },
      ],
    },
    {
      id: "netoff",
      status: "available",
      cards: [
        { id: "invoice-debts", tab: "customers" },
        { id: "invoice-debts", tab: "suppliers" },
      ],
    },
    {
      id: "posting",
      status: "available",
      cards: [
        { id: "journal-entries-finance", tab: "pending" },
        { id: "fixed-assets-finance" },
        { id: "opex" },
        { id: "approvals" },
      ],
    },
    {
      id: "reports",
      status: "available",
      cards: [
        { id: "financial-statements-finance", tab: "trial-balance" },
        { id: "financial-statements-finance", tab: "b02" },
        { id: "financial-statements-finance", tab: "b01" },
        { id: "financial-statements-finance", tab: "b03" },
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
  legacy: [{ id: "cashflow-legacy" }],
};
