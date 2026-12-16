/**
 * Cột của sheet bảng kê; khóa khớp `CASE_SHEET_COLUMN_KEYS` phía API. Thứ tự cột trong file do API
 * quyết định, ở đây chỉ gom nhóm để chọn.
 */
export const CASE_EXPORT_COLUMN_GROUPS = [
  {
    key: "general",
    columns: [
      "index",
      "caseCode",
      "licensePlate",
      "customerCode",
      "accountKey",
      "customerName",
      "voucherCustomerName",
      "statusName",
      "classification",
      "receivedAt",
      "completedAt",
      "branchName",
    ],
  },
  {
    key: "receivable",
    columns: [
      "insurerReceivableAmount",
      "customerReceivableAmount",
      "insurerPaidAmount",
      "insurerOutstandingAmount",
      "customerPaidAmount",
      "customerOutstandingAmount",
      "unassignedCommissionAmount",
      "totalAmountWithTax",
      "paidAmount",
      "outstandingAmount",
      "overCollectedAmount",
      "receiptNote",
      "expectedIn",
    ],
  },
  {
    key: "payable",
    columns: [
      "costParts",
      "costOutsource",
      "costBrokerCommission",
      "costAssessorCommission",
      "costCommission",
      "costGeneralCommission",
      "costOther",
      "costUnreconciled",
      "payableAmount",
      "paidOutAmount",
      "remainingPayable",
      "overPaidAmount",
      "paymentNote",
      "plannedOut",
    ],
  },
  {
    key: "profit",
    columns: [
      "vatAmount",
      "revenue",
      "cost",
      "profit",
      "margin",
      "linkedInvoices",
    ],
  },
  {
    key: "vehicle",
    columns: [
      "chassisNumber",
      "vehicleBrand",
      "vehicleModel",
      "manufactureYear",
      "payerName",
    ],
  },
  {
    key: "system",
    columns: ["exclusionRules", "createdAt", "updatedAt", "dataAsOf"],
  },
] as const;

const OPTIONAL_COLUMNS = new Set<string>([
  "chassisNumber",
  "vehicleBrand",
  "vehicleModel",
  "manufactureYear",
  "payerName",
  "exclusionRules",
  "createdAt",
  "updatedAt",
  "dataAsOf",
]);

export const CASE_EXPORT_ALL_COLUMNS: string[] =
  CASE_EXPORT_COLUMN_GROUPS.flatMap((group) => [...group.columns]);

export const CASE_EXPORT_DEFAULT_COLUMNS = CASE_EXPORT_ALL_COLUMNS.filter(
  (key) => !OPTIONAL_COLUMNS.has(key),
);
