import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const inventoryGuideEn = {
  "erp-inventory-vouchers": {
    purpose:
      "Records every stock movement: receipts (NK), issues (XK) and adjustments (KK, DC).",
    steps: [
      "Click “Add New”, then choose a receipt, an issue or an adjustment.",
      "Choose the warehouse, date and source document if there is one (purchase order, sales order).",
      "Add items and quantities. For long vouchers, use “Import from Excel”.",
      "For vehicles, enter the chassis number, engine number, vehicle serial and internal serial of each unit.",
      "On an issue, choose the right type: sales, production, warranty, internal or other. On an adjustment, choose the reason.",
      "Review and post the voucher; stock changes right away.",
    ],
    notes: [
      "Drafts do not change stock.",
      "Cancelling a voucher creates a reversing entry that restores stock and keeps the trail.",
      "Production orders create their own vouchers, so you do not enter those by hand.",
    ],
  },
  "erp-inventory-stock": {
    purpose:
      "See how much of each item is on hand, how much is reserved and how much is available.",
    steps: [
      "Filter by in stock, “Out of Stock” or “Negative Stock”.",
      "Read the three main figures: on hand, reserved and available.",
      "Open “View Details” on an item to see “Inventory History”.",
      "Click “Export Excel” when you compare with a stock count.",
    ],
    notes: [
      "Available = on hand − reserved. Promise deliveries based on the available figure, not on hand.",
      "If stock differs from reality, enter an adjustment voucher; the figure cannot be edited here.",
    ],
  },
  "inventory-dashboard": {
    purpose:
      "A quick view of the warehouse: item count, receipts and issues, low stock and slow-moving goods.",
    steps: [
      "Choose the period, warehouse and item type.",
      "Read the figures at the top.",
      "Check out-of-stock and low-stock items to plan purchases.",
      "Check slow-moving items: no issue for 90 days or more.",
    ],
    notes: [
      "Low stock is measured against what 5 vehicles need by BOM; items outside any BOM use a threshold of 5.",
    ],
  },
  "erp-inventory-tracking": {
    purpose:
      "Look up one vehicle or lot by serial, VIN or lot number: where it is and who bought it.",
    steps: [
      "Enter the serial, VIN or lot number in the search box.",
      "Read the current status: in stock, reserved, assembled or sold.",
      "Open “View Details” for the full record.",
      "Open the related goods issue or sales order from the row menu.",
    ],
    notes: [
      "If a chassis or engine number is wrong, use “Edit” (permission required).",
    ],
  },
} satisfies ErpHomeGuideMap;
