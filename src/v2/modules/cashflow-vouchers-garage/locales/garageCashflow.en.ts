import type { garageCashflowVi } from "./garageCashflow.vi";

export const garageCashflowEn: typeof garageCashflowVi = {
  page: {
    title: "Garage cash flow",
    subtitle: "Garage V2 receipts and payments: create, approve, settle debts",
  },
  tabs: {
    overview: "Overview",
    vouchers: "Vouchers",
    forecast: "Forecast",
  },
  period: {
    label: "Period",
    placeholder: "Select period",
  },
  actions: {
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
    tabAllocations: "Debt settlement",
    save: "Save",
    close: "Close",
    edit: "Edit",
    casePlaceholder: "Service order code (optional)",
    licensePlatePlaceholder: "Plate number",
    voucherCodeAuto: "The code is generated on save",
    loadError: "Could not load the voucher",
  },
  toast: {
    listError: "Could not load vouchers",
    created: "Voucher {{code}} created",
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
