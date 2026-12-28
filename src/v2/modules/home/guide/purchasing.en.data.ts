import type { HomeGuideMap } from "./homeGuide.type";

export const purchasingGuideEn = {
  "erp-suppliers": {
    purpose:
      "Supplier directory for purchase orders, purchase invoices and payables.",
    steps: [
      "Search by name, code or tax code to avoid duplicates.",
      "Use the add-supplier button and enter the legal name (required), display name and tax code.",
      "Fill in the contact details and address, then save.",
      "Set suppliers you no longer work with to “Inactive”.",
    ],
    notes: [
      "Enter the correct tax code so purchase invoices are easy to match.",
    ],
  },
  purchasing: {
    purpose:
      "Enter purchase orders, track how much has arrived and which invoices belong to them.",
    steps: [
      "Click “Create New”, then choose the supplier and order date and add at least one line.",
      "Create a draft if you still need to edit, or create the order when it is final. A draft can be confirmed later.",
      "When goods arrive, use “Receive Inventory” on the order to create the receipt from it.",
      "Link the supplier's VAT invoice to the order.",
      "Open the order to see payments, linked documents, attachments and history.",
    ],
    notes: [
      "Receiving status follows the receipts: “Partially Received” or “Fully Received”.",
      "For a monthly list, use the Excel export by period.",
    ],
  },
  "purchasing-report-dashboard": {
    purpose:
      "See purchase quantity over time to balance it against sales and stock.",
    steps: [
      "Choose the period.",
      "Check the total quantity and the quantity trend chart.",
      "Compare periods to spot unusually high or low purchases.",
    ],
    notes: ["This page is read-only. Figures come from purchase orders."],
  },
  "procurement-orders-erp": {
    purpose:
      "One purchase order for every branch, used to buy fixed assets, tools and services.",
    steps: [
      "Click “New order”, pick the branch and supplier, then add asset or tool lines.",
      "Add an “Attached cost” line for delivery or installation so it joins the original cost.",
      "Confirm the order, issue it to the supplier, then click “Confirm received” on arrival.",
      "Link the invoice in the Receipt and invoice section once it arrives.",
    ],
    notes: [
      "Each asset received becomes a draft card on the Assets & tools page.",
      "An order received without an invoice cannot be linked to one unless the receipt is undone.",
    ],
  },
} satisfies HomeGuideMap;
