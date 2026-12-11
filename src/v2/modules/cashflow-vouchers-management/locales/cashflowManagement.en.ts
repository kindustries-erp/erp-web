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
  columns: {
    transDate: "Date",
    account: "Account / cash book",
    referenceNumber: "Reference",
    description: "Description",
    credit: "In",
    debit: "Out",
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
