import type { InvoiceRelationRole, InvoiceRow } from "../invoice.types";

export type InvoiceTaxStatusKind =
  | "new"
  | "replacement"
  | "adjustmentIncrease"
  | "adjustmentDecrease"
  | "adjustmentInfo"
  | "replaced"
  | "adjusted"
  | "cancelled";

type StatusRow = Pick<
  InvoiceRow,
  "taxInvoiceStatus" | "taxTab" | "totalAmount" | "total"
>;

const taxStatusOf = (row: Pick<InvoiceRow, "taxInvoiceStatus" | "taxTab">) =>
  String(row.taxInvoiceStatus ?? (row.taxTab === "new" ? "1" : "3"));

/** Trạng thái thuế kèm chiều điều chỉnh, xét theo dấu tổng tiền. */
export function resolveTaxStatusKind(row: StatusRow): InvoiceTaxStatusKind {
  switch (taxStatusOf(row)) {
    case "2":
      return "replacement";
    case "3": {
      const total = row.totalAmount ?? row.total;
      if (total === 0) return "adjustmentInfo";
      return total < 0 ? "adjustmentDecrease" : "adjustmentIncrease";
    }
    case "4":
      return "replaced";
    case "5":
      return "adjusted";
    case "6":
      return "cancelled";
    default:
      return "new";
  }
}

const POINTS_TO_ORIGINAL: readonly InvoiceRelationRole[] = [
  "REPLACES",
  "ADJUSTS",
];

/** Hóa đơn điều chỉnh/thay thế mà chưa biết hóa đơn gốc là số nào. */
export const isOriginalInvoiceUnknown = (
  row: Pick<InvoiceRow, "taxInvoiceStatus" | "relations">,
): boolean =>
  ["2", "3"].includes(String(row.taxInvoiceStatus ?? "")) &&
  !(row.relations ?? []).some((item) => POINTS_TO_ORIGINAL.includes(item.role));
