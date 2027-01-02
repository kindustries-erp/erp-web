const columns = {
  code: "Code",
  verdict: "Conclusion",
  date: "Date",
  description: "Description",
  moneyIn: "Money in",
  moneyOut: "Money out",
  invoice: "Invoice",
  amount: "Matched amount",
  left: "Remaining",
  partner: "Partner",
  purpose: "Purpose",
  branch: "Branch",
  note: "Note",
  memo: "Private note",
  account: "Account",
  classification: "Classification",
  kind: "Type",
  party: "Party",
  total: "Total",
  statement: "Cash line",
  flowDescription: "Cash line description",
  elsewhere: "Matched elsewhere",
  used: "Used",
  usedBy: "Used by",
};

const sheets = {
  invoice: "By invoice",
  out: "Sales invoices",
  in: "Purchase invoices",
};

/** What to fill in each column: shown on the column name and in the guide. */
const hints = {
  invoice:
    "Pick the invoice this money pays for. For more than one, press + in the cell.",
  statement:
    "Pick the cash line that paid this invoice. For more than one, press + in the cell.",
  amount:
    "Filled when you pick a document. Change it when only part of the money is used.",
  partner: "The customer or supplier of this money.",
  purpose:
    "What this is for. The number in front is the account. The classification follows from it.",
  branch: "The branch that bears this money.",
  note: "Note of the document on this row, visible to everyone.",
  memo: "Your own note, kept in the draft only.",
};

export const financeReconciliationEn = {
  legend: { locked: "Held by a garage case" },
  guide: {
    topics: {
      manyInvoices: {
        title: "One payment for several invoices",
        body: "On the cash line sheet, pick the first invoice, press + in the cell and pick the next one on the new row. Example: 10 million received, invoices of 6 and 7 million. The system fills 6 and 4, and the second invoice has 3 left.",
      },
      manyStatements: {
        title: "One invoice paid by several cash lines",
        body: "On the By invoice sheet, do the same in the Cash line cell.",
      },
      full: {
        title: "The + is dimmed",
        body: "The document has no money left. Lower the Matched amount on the existing row, then you can add another.",
      },
    },
  },
  button: "Reconcile with invoices",
  openFrom: "Source",
  sources: { BANK: "Bank statement", CASH: "Cash book" },
  drawer: {
    sessionTitle: "{{source}} · {{period}}",
    filled: "{{count}} filled cells, saved at {{time}}",
  },
  history: {
    empty: "No reconciliation yet",
    loadError: "Could not load reconciliation history",
    discardTitle: "Discard unapplied reconciliation batch",
    discardMessage:
      "This batch has not changed anything. Once discarded it cannot be applied.",
  },
  revert: { title: "Undo reconciliation" },
  preview: {
    title: "Review before saving",
    empty: "The filled cells do not change anything in the system",
    errors: "Invalid cells ({{count}}), will not be saved",
    errorRow: "{{message}}",
    apply: "Save {{count}} changes",
    confirmTitle: "Save to the system",
    confirmMessage:
      "Save {{count}} changes to the system. Matching reduces the real invoice debt.",
    conflictWarning:
      "{{count}} of them were changed in the system after the data was loaded and will be overwritten.",
    applied: "Saved {{count}} changes",
    applyError: "Could not save to the system; your draft is kept",
  },
  change: { before: "When loaded", after: "Will save" },
  page: {
    title: { BANK: "Reconcile statement", CASH: "Reconcile cash book" },
    sheets: {
      BANK: { statement: "By statement", ...sheets, bank: "Statement" },
      CASH: { statement: "By cash book", ...sheets, bank: "Cash book" },
    },
    columns,
    hints,
    kinds: { IN: "Sales", OUT: "Purchase" },
    verdicts: {
      all: "All conclusions",
      open: "Not finished",
      suggested: "With suggestion",
      done: "Fully matched",
      exempt: "No invoice needed",
    },
    verdictOf: {
      done: "Fully matched",
      partial: "Partly matched",
      noInvoice: "No invoice yet",
      noMoney: "No money yet",
      over: "Over the amount",
      exempt: "No invoice needed",
      pending: "Awaiting adjustment",
    },
    noScopeHint:
      "Open it with Reconcile with invoices on the statement or invoice page.",
    outsideColumn: "Matched outside the statement sheet",
    adjustedColumn: "Not to be matched",
    usedElsewhere: "Elsewhere",
    strong: "sure",
    weak: "review",
    reasons: {
      AMOUNT: "same amount",
      PARTNER: "same partner",
      NAME: "similar name",
      INVOICE_NO: "description has the invoice number",
    },
    suggestionHint: "Suggested {{amount}}: {{reasons}}",
    suggested: "Suggested",
    accept: "Accept {{code}}",
    acceptStrong: "Accept sure suggestions ({{count}})",
    accepted: "Filled {{count}} suggestions into the draft",
    documentFull:
      "This document has nothing remaining or is already on another row",
    overAmount: "Over the remaining amount, at most {{max}}",
    garageLocked:
      "Created by garage case {{code}}; edit it in garage reconciliation",
    clearValue: "Clear value",
    addNext: {
      invoice: "Add invoice, {{left}} left",
      statement: "Add cash line, {{left}} left",
    },
    addFull: {
      invoice: "No money left. Lower the Matched amount to add another invoice",
      statement:
        "The invoice is fully paid. Lower the Matched amount to add another cash line",
    },
    closed: {
      loan: "Loans are not matched with invoices, so this cell stays empty",
      pending: "Adjustment invoice not yet paired with its original",
      pickFirst: "Pick a document first; the amount fills in by itself",
      invoiceRight: "You need the right to edit invoices",
    },
    addPair: { invoice: "Add invoice", statement: "Add cash line" },
    unlink: { invoice: "Unlink invoice", statement: "Unlink cash line" },
    resetRow: {
      statement: "Discard changes of this cash line",
      invoice: "Discard changes of this invoice",
    },
    openSource: "Open cash line details",
    moved:
      "{{count}} filled cells clash with recent changes in the system, or their document is gone. Review them before saving.",
    card: {
      toggle: "Info card",
      none: "None",
      total: "Total",
      left: "Remaining",
      invoices: "Invoices",
      statements: "Cash lines",
      account: "Account",
      elsewhere: "Matched elsewhere",
    },
  },
};
