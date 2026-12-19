import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const salesGuideEn = {
  "erp-customers": {
    purpose:
      "Shared customer directory for sales orders, invoices and debts. Create the customer here before you enter a sales order.",
    steps: [
      "Search by name, code or tax code to make sure the customer does not exist yet.",
      "Use the add-customer button and enter the legal name (required), display name and tax code. The partner code is generated for you.",
      "Fill in the contact details and address, then save.",
      "To change a record, open the row menu and choose “Edit”. Set customers you no longer work with to “Inactive”.",
    ],
    notes: [
      "Customers and suppliers share one partner directory.",
      "Deactivate partners that already have documents instead of deleting them, so their history stays readable.",
    ],
  },
  "erp-sales-orders": {
    purpose:
      "Enter and track sales orders: who buys, what, at what price, and how much is reserved and delivered.",
    steps: [
      "Click “Create New”, then choose the customer (required), order date and expected delivery date.",
      "Add each line: item, quantity and unit price. For serial-tracked goods, pick the exact serial or chassis numbers.",
      "Create a draft if you are not sure yet, or create the order when it is final. A draft can be confirmed later.",
      "On a confirmed order, hold stock with “Reserve” in the row menu; release it with “Unreserve”.",
      "When you deliver, confirm the delivery, then pick the serials and delivery date.",
      "Use “Export XLSX” to get the order file for the customer.",
    ],
    notes: [
      "The number of serials must equal the line quantity.",
      "Only drafts can be deleted. Cancel orders that are confirmed or reserved.",
      "Status goes from “Draft”, “Confirmed”, “Reserved” to “Delivering” and “Delivered”. Partial statuses mean some lines are not complete.",
    ],
  },
  "after-sales": {
    purpose:
      "Track sold vehicles by serial or VIN: who received them, when, and how long the warranty lasts.",
    steps: [
      "Find the vehicle by serial, VIN or customer.",
      "Open the details to see the customer, dealer and delivery date.",
      "In the warranty section, enter the activation date and the term in months.",
      "Save your changes.",
    ],
    notes: [
      "Warranty status is one of: not activated, under warranty, expired.",
    ],
  },
  "sales-report-dashboard": {
    purpose:
      "See sales quantity over time and the sales mix, for meetings and planning.",
    steps: [
      "Choose the period.",
      "Check the total quantity and the quantity trend chart to see whether sales go up or down.",
      "Check “Color Distribution” to see which colors sell most.",
    ],
    notes: [
      "This page is read-only. Fix wrong figures in the source sales order.",
    ],
  },
} satisfies ErpHomeGuideMap;
