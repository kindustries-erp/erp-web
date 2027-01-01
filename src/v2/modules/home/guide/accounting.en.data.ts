import type { HomeGuideMap } from "./homeGuide.type";

export const accountingGuideEn = {
  "settings-accounts": {
    purpose:
      "The chart of accounts. Posting rules and the general journal take their accounts from here.",
    steps: [
      "Search the account number to make sure it does not exist.",
      "Click “Add account” and enter the number, name, type and parent account.",
      "Stop using accounts you no longer need.",
    ],
    notes: [
      "Agree with the chief accountant before you add or change accounts.",
    ],
  },
  "erp-invoices": {
    purpose:
      "Manage purchase and sales invoices, link them to orders and service cases, and reconcile them with bank transactions.",
    steps: [
      "Get invoices by syncing from the tax authority (GDT), or import the XML files.",
      "Open an invoice, set its category and link it to a purchase order, sales order or garage case.",
      "Reconcile the invoice with the matching bank transactions.",
      "For many invoices, select the rows and use the bulk assign or suggested matching actions.",
      "Get files with the Excel or PDF export.",
    ],
    notes: [
      "Files for invoices that already exist are skipped on import.",
      "Check whether the invoice is original, replaced, adjusted or cancelled before you reconcile it.",
      "If the original PDF is missing, the lookup information shows how to get it from the invoice provider's portal.",
    ],
  },
  "cashflow-management": {
    purpose:
      "Manage bank and cash money: import statements, classify transactions and match them with invoices.",
    steps: [
      "On the bank statement tab, import the bank's .xlsx or .csv statement file.",
      "Set the category and purpose of each transaction.",
      "Match transactions with invoices.",
      "For cash, enter receipts and payments on the cash book tab.",
      "Check the “Overview” tab for money in and out in the period.",
    ],
    notes: [
      "Duplicate transactions in a statement are skipped. If you imported the wrong file, use “Undo Import”.",
      "The matching status shows whether a transaction is fully matched, partly matched or not matched.",
    ],
  },
  "invoice-debts": {
    purpose:
      "See debts by customer and supplier, calculated from invoices and matched payments.",
    steps: [
      "Choose the customer tab (receivables) or the supplier tab (payables).",
      "Check the age of the debt to find long overdue items.",
      "Open a partner to see unpaid invoices and unallocated amounts.",
      "Export the debt table to Excel.",
    ],
    notes: [
      "If money has arrived but the debt has not gone down, the transaction is usually not matched with its invoice yet.",
    ],
  },
  opex: {
    purpose:
      "Track the company's operating costs and whether they are paid. Admins only.",
    steps: [
      "Click “Add Expense” and enter the content, amount and due date.",
      "For regular costs, repeat by month, quarter or year.",
      "Update the status: paid, partly paid or unpaid.",
      "For a cost similar to last period, use “Duplicate”.",
    ],
    notes: ["Workshop costs belong in Garage operating expenses."],
  },
  "posting-rules-finance": {
    purpose:
      "Sets which accounts each kind of transaction debits and credits, so entries can be created for you.",
    steps: [
      "Check the “Not configured” area to see which categories have no rule.",
      "Click “Add rule” and choose the category and direction.",
      "Add debit and credit lines with their accounts, then save.",
    ],
    notes: ["A category without a rule cannot produce automatic entries."],
  },
  "journal-entries-finance": {
    purpose:
      "The general journal: create entries from invoices and cashflow, check them, then approve.",
    steps: [
      "Choose a date range and create entries waiting for approval from the documents in it.",
      "Open each entry and check its debit and credit lines and source document.",
      "Click “Approve” if it is right, or “Reject” if it is wrong.",
    ],
    notes: [
      "An entry can be approved only when total debit equals total credit.",
      "If a kind of transaction has no posting rule, add one in Posting rules first.",
      "A source mismatch means the source document changed after the entry was created.",
    ],
  },
  "financial-statements-finance": {
    purpose:
      "View the income statement (B02), cash flow (B03) and balance sheet (B01) by month, and the trial balance by period.",
    steps: [
      "Choose the year and the book (financial or management); turn on “Include pending entries” to preview.",
      "Trial balance tab: expand a split account to see each child account by branch.",
      "Income statement and Balance sheet tabs: read the figures for each month and the whole year.",
      "Cash flow (B03) tab: figures come from bank statements and cash books; people with only statement or cash book access can still open this tab.",
    ],
    notes: [
      "The form follows the accounting regime in the company profile (TT133 by default); the Regime box only changes it for viewing.",
      "The branch follows the branch selected in the top bar.",
    ],
  },
  "fixed-assets-finance": {
    purpose:
      "Track fixed assets and tools, and calculate monthly depreciation and allocation for each branch.",
    steps: [
      "Receive goods on a company purchase order to get a draft card, or enter opening balances for older assets.",
      "Open the draft card, click “Put in use”, then pick the group, months and cost branches.",
      "Each month open the Monthly charge tab, review it, then post each branch.",
      "Transfer, revalue, dispose or report a loss from the card itself.",
    ],
    notes: [
      "Entries are generated and wait for approval in the General journal.",
      "Months are posted in order; only the latest one can be reopened, while its entry is not approved.",
    ],
  },
} satisfies HomeGuideMap;
