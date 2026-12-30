export const debtDiagnosisEn = {
  launcher: "Ask why a customer still owes",
  title: "Why is it still owed?",
  subtitle: "Checks invoices, receipts and bank statements",
  greeting:
    "Enter a license plate, service order no. or amount. I will check invoices, receipts, then bank statements for each order.",
  placeholder: "Plate, order no. or amount",
  send: "Send",
  checking: "Checking",
  error: "Could not run the check. Please try again.",
  notFound:
    "No service order found. Try a license plate, order no. or amount. Vouchers not linked to a service order cannot be found here.",
  choose:
    "{{count}} vehicles match, showing the {{shown}} that owe the most. Choose one:",
  chooseCase: "{{count}} orders match, showing {{shown}}. Choose one:",
  paidUp: "Fully paid",
  noDebt: "Order {{code}} is at status {{status}} and has no receivable yet.",
  noDebtMany: "{{count}} orders match, none has a receivable yet.",
  match: {
    label: "Matches {{parts}}",
    TOTAL: "order total",
    CUSTOMER: "customer share",
    INSURER: "insurer share",
    OUTSTANDING: "amount owed",
    RECEIPT: "receipt",
    PAYMENT: "payment",
  },
  summary:
    "{{subject}}: {{count}} orders, {{todo}} need action, {{done}} done. Still owes {{amount}}.",
  coverage:
    "Bank statements are imported up to {{bank}}, the cash book up to {{cash}}. Later payments are not included.",
  omitted: "{{count}} more orders of this vehicle are not shown.",
  owes: "Owes {{amount}}",
  settled: "Done",
  noSender: "Unknown sender",
  party: { CUSTOMER: "Customer", INSURER: "Insurer" },
  paidOf: "Received {{paid}} / {{expected}}",
  invoice: {
    OK: "Correct: {{actual}}.",
    MISMATCH:
      "Wrong: issued {{actual}}, service order is {{expected}}, off by {{difference}}.",
    MISSING: "No invoice yet. This order needs one for {{expected}}.",
    NOT_REQUIRED: "This order has no invoice.",
  },
  invoiceNumbers: "No.",
  ledgerMismatch:
    "Customer and insurer shares in the ledger differ from the order total by {{amount}}.",
  needsAction: "Needs action",
  open: "Open {{code}}",
  copy: "Copy {{code}}",
  viewBankLine: "View bank line",
  expand: "Show details of {{code}}",
  collapse: "Collapse {{code}}",
  amounts: {
    expected: "Receivable",
    paid: "Received",
    due: "Short",
    over: "Overpaid",
  },
  steps: {
    invoice: "1. Invoice",
    receipt: "2. Receipts",
    bank: "3. Statement",
  },
  receiptStep: {
    NONE: "No receipt yet.",
    SHORT: "Received {{paid}}, still short {{due}}.",
    FULL: "Received in full: {{paid}}.",
    OVER: "Overpaid by {{over}}.",
  },
  bankStep: {
    SKIPPED:
      "Not checked against statements because this order has no invoice.",
    UNLINKED: "{{count}} receipts are not linked to a bank line.",
    FOUND: "The statement has {{found}} without a receipt.",
    EMPTY: "No money for this order on the statement yet.",
    CASH: "Not paid through the bank, not checked against statements.",
    LINKED: "Every receipt is linked to a bank line.",
  },
  todoLabel: "Next step",
  todoInvoice: {
    MISMATCH:
      "Fix the invoices to total {{expected}}, then ask again. Payments were not checked because the invoices are wrong.",
    MISSING:
      "Issue an invoice for {{expected}}, then ask again. Payments were not checked because there is no invoice.",
  },
  todo: {
    PAID_NO_EVIDENCE: "Open the unlinked receipt and link it to its bank line.",
    OVERPAID:
      "Check the {{over}} overpayment: a receipt may be duplicated or recorded on the wrong order.",
    UNDERPAID:
      "The customer is short {{due}}. Collect it, then record a receipt.",
    UNDERPAID_NO_EVIDENCE:
      "Link the receipt to its bank line, and collect the remaining {{due}}.",
    UNPAID: "Nothing received yet. Collect {{due}}, then record a receipt.",
    MONEY_FOUND_EXACT:
      "The money has arrived in full. Record a receipt for {{found}} and link it to the bank line above.",
    MONEY_FOUND_LESS:
      "Record a receipt for {{found}} from the bank line above. The customer is then short {{short}}.",
    MONEY_FOUND_MORE:
      "The statement has {{found}}, more than the {{due}} owed. Check it was paid for this order before recording a receipt.",
  },
  receipt: "Receipt {{code}} · {{date}} · {{amount}}",
  evidence: {
    LINKED: "Linked to statement {{date}}, {{sender}}",
    MATCHED: "Not linked. A matching line exists: {{date}}, {{sender}}",
    NOT_BANK: "{{method}}, not checked against statements",
    NONE: "Not linked, no matching bank line",
    NOT_REQUIRED: "{{method}}",
  },
  unallocated: "{{amount}} of this receipt is not split yet",
  createReceipt: "Create receipt",
  hasReceipt: "Already has receipt {{codes}}",
  candidates: "Statement lines that may belong to this order",
  signals: {
    PLATE: "Plate matches",
    CASE_CODE: "Order code matches",
    INVOICE_NO: "Invoice no. matches",
    NAME: "Name matches",
    AMOUNT: "Amount matches",
    OTHER_PLATE: "Mentions another plate",
  },
  usedBy: "Used for {{codes}}, {{amount}} left",
  confirm: "This was paid for this order",
  confirmed: "Confirmed {{date}} {{name}}",
  confirmError: "Could not save the confirmation. Please try again.",
  remove: "Remove confirmation",
  removeTitle: "Remove this confirmation?",
  removeMessage:
    "This bank line will no longer be marked as paid for the order. Debts and receipts do not change.",
};
