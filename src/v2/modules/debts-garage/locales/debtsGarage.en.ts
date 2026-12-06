import type { debtsGarageVi } from "./debtsGarage.vi";

export const debtsGarageEn: typeof debtsGarageVi = {
  page: {
    title: "Garage debts (v2)",
    subtitle:
      "Receivables and payables from the debt ledger, grouped by vehicle by default",
  },
  tabs: {
    overview: "Overview",
    debtsOverview: "Debts overview",
    receivable: "Receivable",
    payable: "Payable",
    stats: {
      remainingReceivable: "Still receivable",
      remainingPayable: "Still payable",
    },
  },
  horizonDrawer: {
    title: "Receivable: {{horizon}}",
    remaining: "Outstanding",
    received: "Collected",
    count: "Cases",
  },
  groupDrawer: {
    createReceipt: "New receipt",
    related: "Related",
    receivableParties: "Customers, insurers (receivable)",
    payableParties: "Suppliers, commissions (payable)",
    noDebt: "No debts in this direction",
  },
  export: {
    title: "Export garage debts to Excel",
    subtitle: "Exports with the filters currently on the page",
    columnsTitle: "Columns in the file (fixed)",
    kindLabel: "File",
    kinds: {
      customers: "Receivable",
      suppliers: "Payable",
      all: "Both",
    },
    kindHints: {
      customers: "Keeps the keyword and column filters of the Receivable table",
      suppliers: "Keeps the keyword and column filters of the Payable table",
      all: "Two sheets; only grouping and scope apply",
    },
    keyword: "Keyword",
    noKeyword: "None",
    columnFilters: "Column filters",
    columnFilterCount: "{{count}} conditions",
    none: "None",
    open: "Export Excel",
  },
  errors: {
    load: "Could not load debt data",
  },
};
