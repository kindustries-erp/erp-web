import type { cashflowManagementVi } from "./cashflowManagement.vi";

export const cashflowManagementEn: typeof cashflowManagementVi = {
  page: {
    title: "Statements & cash books",
    subtitle: "Bank and cash flow with linked invoices",
    empty: "No transactions",
    loadError: "Could not load transactions",
    search: "Search description, reference, partner",
  },
  tabs: { BANK: "Bank statements", CASH: "Cash books" },
  filter: {
    bankAccount: "Bank account",
    cashBook: "Cash book",
    all: "All",
  },
  drawer: {
    title: "Transaction {{code}}",
    loadError: "Could not load the transaction",
    info: "Transaction",
    labels: "Management labels",
    garage: "Linked garage vouchers",
    correspondent: "Counterparty account",
    note: "Note",
    amount: "Amount",
  },
  form: {
    save: "Save",
    cancel: "Cancel",
    saved: "Labels saved",
    saveError: "Could not save",
    partnerNotInList:
      "This partner is not in the list yet. Create it first, then pick it.",
    discardTitle: "Discard changes?",
    discardMessage: "Your edits have not been saved.",
    discard: "Discard",
    keep: "Keep editing",
  },
  links: {
    title: "Linked invoices",
    linked: "Invoice linked",
    unlinked: "Invoice unlinked",
    error: "Could not update the link",
  },
  columns: {
    transDate: "Date",
    account: "Account / cash book",
    referenceNumber: "Reference",
    description: "Description",
    balance: "Balance",
    partner: "Partner",
    classification: "Classification",
    purpose: "Purpose",
    invoice: "Invoice",
    linkStatus: "Invoice link",
    branches: "Branches",
  },
  linkStatus: { LINKED: "Linked", UNLINKED: "Not linked" },
};
