import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

/** Phân hệ Garage và VinFast. */
export const garageGuideEn = {
  "garage-customer-profiles": {
    purpose:
      "Workshop customer profiles: contact details, vehicles, visits and debts.",
    steps: [
      "Search by name, phone number or plate before you create a new one.",
      "Click “Add customer” and enter the name, phone number and customer type (individual, company, insurer, supplier…).",
      "Open the profile to add vehicles and to see past cases and debts.",
    ],
    notes: [
      "The citizen ID must have 12 digits. A tax code cannot be used on two profiles.",
    ],
  },
  "garage-cases": {
    purpose:
      "Track repair cases: quotes, work in progress, completion, revenue, cost and profit per case.",
    steps: [
      "Cases come from KGara and sync several times a day. If you need them now, sync and choose a date range.",
      "Open a case, check the general information and set its ERP category.",
      "Link sales and purchase invoices to the case.",
      "Enter receipts and payments against the case.",
      "Check the business performance section for the profit of the case.",
      "Open “Parts & Labor Statement” to see parts and labor across cases.",
    ],
    notes: [
      "Reports use the completion date; cancelled cases are not counted.",
      "When a case is closed, an expected receipt is created, due in 7 days.",
      "The exclusion rules in a case can leave it out of reports or out of debts.",
    ],
    adminNotes: [
      "The v2 page can create cases directly in the ERP and adds vehicle reception.",
    ],
  },
  "garage-cashflow": {
    purpose:
      "Records workshop receipts and payments, plus expected receipts and payments.",
    steps: [
      "Click “Create Voucher” and choose a receipt or a payment.",
      "Enter the transaction date, amount, payment method and payment content.",
      "Link the service case and partner so the right debt is reduced.",
      "If a possible duplicate is reported, check it; if the voucher is really new, choose “Continue anyway”.",
      "Payments go through pending approval, approved, then paid.",
    ],
    notes: [
      "An expected receipt is money you plan to collect. It does not reduce debt yet.",
      "The payment status of a paid voucher cannot be changed.",
      "Sales commission and consumables go to Operating expenses and do not reduce debt.",
      "You can download a QR image or print a voucher with a QR code for bank transfer.",
    ],
    adminNotes: [
      "The v2 page combines overview, vouchers, receivables and payables on one finance page.",
    ],
  },
  "garage-debts": {
    purpose:
      "See who owes the workshop and who the workshop owes: customers, insurers, suppliers, commissions.",
    steps: [
      "Choose receivables or payables.",
      "Check the age of the debt: 0–30, 31–60, 61–90 and over 90 days.",
      "Open a partner to see the cases still unpaid.",
      "Collect or pay by entering a voucher in Garage cashflow.",
    ],
    notes: [
      "Debts are calculated from cases and vouchers. They are not typed in by hand.",
    ],
  },
  "garage-customer-care": {
    purpose:
      "Sends Zalo messages to customers after a repair and collects their ratings. Admins only.",
    steps: [
      "On the “Settings” tab, enter the ZBS template code, how many days after completion to send, and the sending hours.",
      "Send a test message to your own number to check the content.",
      "Turn the campaign on, then click “Save settings”.",
      "Check “Message log” to see which messages were sent or failed.",
      "Check “Ratings” and record follow-up for unhappy customers.",
      "Add customers who do not want messages to “Opt-outs”.",
    ],
    notes: [
      "Check whether the page is in test mode or live mode before you turn the campaign on.",
    ],
  },
  "garage-items": {
    purpose:
      "The workshop's list of parts, supplies and services, used in purchasing and garage stock.",
    steps: [
      "Search by code or name to avoid duplicates.",
      "Click “Add item” and enter the code, name, unit, type, group and unit price.",
      "Choose the right type: VinFast parts, other parts, consumables or services.",
    ],
    notes: [
      "Codes that are not in the list are created when a voucher is saved. Review their type and group afterwards.",
    ],
  },
  "garage-procurement": {
    purpose:
      "Buying for the workshop in three steps: purchase request, purchase order, goods receipt.",
    steps: [
      "Click “New Request”, add lines and attach at least one file (a quote, for example).",
      "Save a draft if you still need to edit, or create it to save and submit for approval at once.",
      "The approver approves or rejects the request.",
      "From an approved request, create a purchase order, choose the supplier and issue the order.",
      "When goods arrive, receive them from the purchase order.",
    ],
    notes: [
      "Only the creator can withdraw a request that is waiting for approval.",
      "You cannot receive more than was ordered, and one receipt covers orders from one supplier only.",
    ],
  },
  "garage-stock-vouchers": {
    purpose: "Receipts, issues and adjustments for the workshop's parts stock.",
    steps: [
      "Create the voucher that fits the job: purchase receipt, other receipt, issue or adjustment.",
      "Add item codes, quantities and unit prices.",
      "Review and post it. Stock changes only from this point.",
      "If you posted by mistake, cancel the voucher and enter it again.",
    ],
    notes: [
      "Status is “Draft”, “Posted” or “Cancelled”.",
      "A receipt can be reversed only while its goods have not been issued or adjusted.",
    ],
  },
  "garage-stock-balances": {
    purpose: "See the workshop's parts stock and average cost.",
    steps: [
      "Filter by “In stock”, “Out of stock” or “Negative”.",
      "Read the quantity on hand and average cost of each code.",
      "Open the stock card to see each receipt and issue.",
      "Click “Export Excel” for a stock count.",
    ],
    notes: [
      "Garage stock is separate from the Inventory module.",
      "Negative stock usually means an issue was posted before its receipt; look for the missing receipt.",
    ],
  },
  "garage-opex": {
    purpose:
      "Records workshop operating expenses and produces the profit report.",
    steps: [
      "Click “Add expense”, choose the report period, expense group and type, then enter the amount.",
      "For fixed costs such as rent, repeat the expense monthly or use “Duplicate”.",
      "Check the lines that come from payment vouchers and commissions.",
      "Download the expense list or the profit report in Excel.",
    ],
    notes: [
      "Lines from payment vouchers and calculated commissions are read-only; edit the source voucher instead.",
    ],
  },
  "vinfast-parts-stock": {
    purpose:
      "Tracks VinFast parts in, out and on hand, based on purchase and sales invoices.",
    steps: [
      "Choose the car parts tab or the motorbike parts tab.",
      "Sync to load new data from purchase and sales invoices.",
      "Read total in, total out and closing stock of each code.",
      "Open a code to see its first-in, first-out (FIFO) ledger.",
      "Click “Export Excel” when you need to compare.",
    ],
    notes: [
      "Figures follow invoices, so a missing invoice makes them differ from the real warehouse.",
    ],
  },
} satisfies ErpHomeGuideMap;
