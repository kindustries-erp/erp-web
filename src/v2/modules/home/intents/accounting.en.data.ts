import type { HomeIntentContentMap } from "./homeIntent.type";

export const accountingIntentsEn = {
  "payment-request": {
    question: "Raise a purchase or service request for approval",
    keywords: ["payment request", "purchase request", "ask for approval"],
    steps: [
      "Buying for the workshop: open “Garage Procurement”, the “Purchase Requests” tab, and click “New Request”.",
      "Add “Goods” or “Service” lines and attach at least one file (a quote, for example).",
      "Click “Save draft” to keep editing, or “Create” to save and send it for approval.",
    ],
    workaround:
      "Purchases outside the workshop (office supplies, for example) have no payment request yet. For now get approval outside the system; after paying, enter the payment on the cash book tab of “Statements & cash books”.",
  },
  "approve-pending": {
    question: "Approve pending requests and journal entries",
    keywords: ["approve", "pending approval", "where to approve"],
    steps: [
      "Workshop purchase requests: open “Garage Procurement”, the “Purchase Requests” tab, open a request that is “Pending approval” and click “Approve” or “Reject”.",
      "Journal entries: open “General journal (v2)”, the “Pending” tab, click “Approve” on an entry, or select several rows and click “Approve selected”.",
    ],
    workaround:
      "There is no single page listing everything waiting for your approval yet. For now open each list as above.",
  },
  "stock-in-out": {
    question: "Receive or issue stock",
    keywords: ["goods receipt", "goods issue", "stock adjustment", "voucher"],
    steps: [
      "Workshop parts: open “Garage Stock Vouchers” and create a purchase receipt, other receipt, issue or adjustment.",
      "General warehouse: open “Vouchers”, click “Add New”, then choose a receipt, an issue or an adjustment.",
      "Add item codes and quantities, review, then post. Stock changes only from this point.",
    ],
  },
  accrual: {
    question: "Accrue revenue or expenses",
    keywords: ["accrual", "allocation", "manual journal entry"],
    steps: [],
    workaround:
      "The system has no manual journal entry yet. “Create entries” in “General journal (v2)” only builds entries from existing invoices, statements and vouchers. For now track accruals outside the system.",
  },
  "fix-journal": {
    question: "Edit or cancel a journal entry",
    keywords: ["adjust entry", "revert", "reverse entry", "wrong posting"],
    steps: [
      "Open “General journal (v2)”.",
      "Entries on the “Pending” tab: open one and click “Edit entry” to change its lines; if it is wrong altogether, click “Reject” or “Delete”.",
      "Entries on the “Posted” tab: click “Cancel entry”, then click “Create entries” to build it again from the source document.",
    ],
    workaround:
      "There is no reversing entry yet. To adjust a posted entry, cancel it and build it again as in step 3.",
  },
  "import-statement": {
    question: "Import a bank statement, enter cash receipts and payments",
    keywords: ["bank statement", "cash receipt", "cash payment", "cash book"],
    steps: [
      "Open “Statements & cash books” and, on the bank statement tab, import the bank's .xlsx or .csv statement file.",
      "Set the category and purpose of each transaction.",
      "For cash, enter receipts and payments on the cash book tab.",
    ],
  },
  "get-invoices": {
    question: "Bring purchase and sales invoices into the system",
    keywords: ["e-invoice", "sync invoices", "import XML", "GDT"],
    steps: [
      "Open “Invoices” and sync from the tax authority (GDT), or import the XML files.",
      "Open an invoice, set its category and link it to a purchase order, sales order or garage case.",
    ],
  },
  "match-payment": {
    question: "Match money received or paid with invoices",
    keywords: ["net off", "reconcile", "settle debt", "debts"],
    steps: [
      "From a statement: open “Statements & cash books” and match transactions with invoices.",
      "From an invoice: open “Invoices” and reconcile it; for many invoices, select the rows and use the suggested matching action.",
      "Check the result in “Partner Debts”.",
    ],
  },
  "post-journal": {
    question: "Create and approve journal entries from documents",
    keywords: ["posting", "general journal", "ledger"],
    steps: [
      "Open “General journal (v2)”, click “Create entries” and choose the date range to build pending entries.",
      "Open each entry and check the debit and credit lines and the source document.",
      "Click “Approve” if it is right, or “Reject” if it is wrong.",
    ],
  },
  "view-reports": {
    question: "View financial statements B01, B02, B03",
    keywords: ["balance sheet", "income statement", "cash flow statement"],
    steps: [
      "Open “Financial statements (v2)” and choose the year and the book.",
      "Check the “Trial balance”, “Income statement” (B02) and “Balance sheet” (B01) tabs.",
      "Cash flow statement: open “Statements & cash books”, the “B03 report” tab.",
    ],
  },
  "add-account": {
    question: "Add a ledger account",
    keywords: ["chart of accounts", "sub-account"],
    steps: [
      "Open “Chart of Accounts” and search the account number to make sure it does not exist.",
      "Click “Add account” and enter the number, name, type and parent account.",
    ],
  },
  "add-posting-rule": {
    question: "Set the posting rule for a transaction type",
    keywords: ["posting rules", "automatic posting", "not configured"],
    steps: [
      "Open “Posting rules” and check the “Not configured” area to see which categories have no rule.",
      "Click “Add rule” and choose the category and direction.",
      "Add the debit and credit lines with their accounts, then save.",
    ],
  },
  "opening-balance": {
    question: "Enter opening balances",
    keywords: ["opening balance", "carry forward"],
    steps: [],
    workaround:
      "There is no screen for opening balances yet. Send the balance sheet to the system administrator to enter them.",
  },
  "close-period": {
    question: "Close the books at period end",
    keywords: ["period closing", "closing entries", "911"],
    steps: [],
    workaround:
      "The system does not lock periods or post closing entries yet. After you finalize the numbers, agree within the team not to edit documents of that period.",
  },
} satisfies HomeIntentContentMap;
