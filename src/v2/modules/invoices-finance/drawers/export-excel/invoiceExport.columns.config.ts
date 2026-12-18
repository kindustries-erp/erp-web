/**
 * Cột Excel của sheet tổng hợp, khớp key `summaryColumns` bên API
 * (`erp-invoices-core/services/sub-services/invoice-export-excel-columns.helper.ts`).
 */
export const INVOICE_EXPORT_COLUMN_GROUPS: {
  key: string;
  columns: string[];
}[] = [
  {
    key: "invoice",
    columns: [
      "invoiceDate",
      "serialNo",
      "invoiceNo",
      "statusName",
      "branchName",
    ],
  },
  { key: "partner", columns: ["partnerName", "taxCode", "address"] },
  {
    key: "amount",
    columns: ["headerDiscountAmount", "preVat", "vatRate", "vat", "total"],
  },
  { key: "extra", columns: ["licensePlate", "wo", "description"] },
  {
    key: "netoff",
    columns: [
      "netOffReferences",
      "netOffTransDate",
      "netOffTransDesc",
      "netOffRefAmount",
      "netOffAmount",
      "remainingAmount",
    ],
  },
];

export const INVOICE_EXPORT_DEFAULT_COLUMNS =
  INVOICE_EXPORT_COLUMN_GROUPS.flatMap((group) => group.columns);
