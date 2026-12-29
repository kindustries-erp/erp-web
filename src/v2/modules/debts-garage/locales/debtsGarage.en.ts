import type { debtsGarageVi } from "./debtsGarage.vi";

export const debtsGarageEn: typeof debtsGarageVi = {
  page: {
    title: "Garage debts (v2)",
    subtitle:
      "Receivables and payables from the debt ledger, grouped by vehicle by default",
  },
  tabs: {
    overview: "Overview",
    receivable: "Receivable",
    payable: "Payable",
    stats: {
      aging: "Debt aging",
      summary: "Debt summary",
      agingReceivable: "Receivable over 30 days",
      agingPayable: "Payable over 30 days",
      totalReceivable: "Total receivable",
      paidReceivable: "Collected",
      collectionRate: "Collection rate",
      totalPayable: "Total payable",
      paidPayable: "Paid",
      paymentRate: "Payment rate",
      netBalance: "Net balance",
      remainingReceivable: "Still receivable",
      remainingPayable: "Still payable",
    },
  },
  overviewSection: {
    title: "Debts",
    hint: "Current balance, not limited to the period",
  },
  search: {
    placeholder: "Search plate, customer, party…",
  },
  horizonDrawer: {
    title: "Receivable: {{horizon}}",
    remaining: "Outstanding",
    received: "Collected",
    count: "Cases",
  },
  excessDrawer: {
    excess: "Excess",
    count: "Cases",
    dueBaseDate: "Debt date",
    searchPlaceholder: "Search case no., plate, party…",
    note: "Amounts only cover the case's overpaid items.",
    supplierNote:
      "These cases have a commission item. The excess is not applied to the commission, which may still show as owed.",
    total: {
      "over-collected": "Receivable",
      "over-paid": "Payable",
      "supplier-excess": "Supplier payable",
    },
    paid: {
      "over-collected": "Collected",
      "over-paid": "Paid",
      "supplier-excess": "Paid to supplier",
    },
  },
  groupDrawer: {
    unpaidCases: "Unpaid",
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
