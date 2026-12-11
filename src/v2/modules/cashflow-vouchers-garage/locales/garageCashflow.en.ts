import type { garageCashflowVi } from "./garageCashflow.vi";

export const garageCashflowEn: typeof garageCashflowVi = {
  page: {
    title: "Garage Finance",
    subtitle:
      "Create and approve vouchers, settle debts; track receivables and payables",
  },
  tabs: {
    overview: "Overview",
    vouchers: "Vouchers",
    stats: {
      thisWeek: "This week",
      periodGroup: "In period",
      expectedGroup: "Expected",
      voucherCount: "Vouchers",
      netPaid: "Net cash flow",
      vouchersSuffix: "vouchers",
      receiptPaid: "Collected",
      paymentPaid: "Paid out",
      receiptExpected: "Expected receipts (incl. pending)",
      paymentExpected: "Expected payments (incl. pending)",
    },
  },
  overview: {
    cashflowTitle: "Cash flow",
  },
  views: {
    overview: "Overview",
    all: "All columns",
  },
  search: {
    placeholder: "Search voucher no., plate, partner, content…",
  },
  period: {
    label: "Period",
    placeholder: "Select period",
  },
  actions: {
    createReceipt: "New receipt",
    createPayment: "New payment",
    createExpectedReceipt: "New expected receipt",
    createExpectedPayment: "New expected payment",
    more: "Actions",
    create: "New voucher",
    export: "Export Excel",
    view: "View details",
    edit: "Edit",
    approve: "Approve",
    markPaid: "Mark as received/paid",
    print: "Print",
    cancel: "Cancel voucher",
    groupLookup: "Lookup",
    groupOperate: "Actions",
    cancelledReason: "Voucher is cancelled",
  },
  cancel: {
    title: "Cancel voucher",
    message:
      "Voucher {{code}} will be cancelled. Amounts it settled will be reversed and the debts restored. This cannot be undone.",
    confirm: "Cancel voucher",
    back: "Go back",
  },
  drawer: {
    viewTitle: "Voucher {{code}}",
    createTitle: "New voucher",
    editTitle: "Edit voucher {{code}}",
    tabDetail: "Details",
    sectionNav: "Voucher sections",
    attachments: "Attachments",
    tabAllocations: "Debt settlement",
    save: "Save",
    close: "Close",
    edit: "Edit",
    casePlaceholder: "Service order code (optional)",
    caseSearchPlaceholder:
      "Search case code, plate, partner code/name, amount...",
    licensePlatePlaceholder: "Plate number",
    voucherCodeAuto: "The code is generated on save",
    loadError: "Could not load the voucher",
  },
  toast: {
    listError: "Could not load vouchers",
    created: "Voucher {{code}} created",
    uploadFailed:
      "Voucher {{code}} created but the attachments were not uploaded. Open it to try again.",
    updated: "Voucher {{code}} saved",
    approved: "Voucher {{code}} approved",
    paid: "Voucher {{code}} marked as received/paid",
    cancelled: "Voucher {{code}} cancelled",
    saveError: "Could not save the voucher",
  },
  export: {
    title: "Export cash flow to Excel",
    subtitle:
      "Create a file by period or by the table filters, download files created earlier.",
    columnsTitle: "Columns in the file (fixed)",
    groupColumns: "Cash flow list",
    tabFilter: "Scope",
    keyword: "Keyword",
    noKeyword: "None",
    columnFilters: "Column filters",
    columnFilterCount: "{{count}} columns",
    none: "None",
  },
};
