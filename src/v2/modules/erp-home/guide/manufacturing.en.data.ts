import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const manufacturingGuideEn = {
  "erp-bom": {
    purpose:
      "Defines the parts needed to build one finished product. Production orders use it to work out the materials to issue.",
    steps: [
      "Create a BOM: enter the name, choose the finished product and the effective date.",
      "Add a line for each part: quantity, unit and scrap rate. For long lists, download the Excel template and import the file.",
      "Save it as a draft if it is not finished, or save and apply it to use it in production right away.",
      "To change quantities, duplicate the old BOM, edit the copy and apply it.",
    ],
    notes: [
      "Only an applied BOM can be chosen in a production order.",
      "Once a BOM has been used in production, only its end date and note can be edited.",
      "An applied BOM cannot be deleted; stop applying it first.",
    ],
  },
  "erp-production": {
    purpose:
      "Runs assembly: reserves materials, issues them to production and receives finished goods.",
    steps: [
      "Create an order: finished product, quantity, warehouse and date. The product must have an applied BOM.",
      "Confirm the order to reserve materials.",
      "Start production and issue the materials; the goods issue is created for you.",
      "When done, enter chassis, engine and serial numbers, then confirm completion; the finished goods receipt is created for you.",
      "Check the new vehicles on the Finished goods page.",
    ],
    notes: [
      "If materials are short, check the available figure in Stock before you confirm.",
      "Cancelling an order releases its reserved materials. Only draft orders can be deleted.",
    ],
  },
  "erp-finished-goods": {
    purpose:
      "Lists finished vehicles one by one, with VIN, engine number and stock status.",
    steps: [
      "Find a vehicle by VIN or engine number.",
      "Read the status to see whether it is in stock or already issued.",
      "Open the details to follow the vehicle from production to sale.",
    ],
    notes: [
      "A vehicle appears here after its production order receives the finished goods.",
    ],
  },
} satisfies ErpHomeGuideMap;
