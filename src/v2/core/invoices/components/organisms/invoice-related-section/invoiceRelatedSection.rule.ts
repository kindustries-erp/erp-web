import type {
  InvoiceRelation,
  InvoiceRow,
} from "../../../domain/invoice.types";
import type { InvoiceMatchPair } from "../../../domain/invoiceAdjustment.types";
import {
  isCountedInvoice,
  isCountedTaxStatus,
} from "../../../domain/rules/invoiceAmount.rule";

export interface InvoiceQuickMatch {
  pair: InvoiceMatchPair;
  adjustingNo: string;
  originalNo: string;
  amount: number;
}

/**
 * Cặp ghép được ngay từ một quan hệ điều chỉnh: hóa đơn kia có trong hệ thống, còn hiệu lực, chưa ghép
 * và có đổi số tiền.
 * Các điều kiện còn lại (cùng người bán, không giảm vượt giá trị gốc) server kiểm khi ghép.
 */
export function quickMatchOf(
  invoice: InvoiceRow,
  relation: InvoiceRelation,
): InvoiceQuickMatch | undefined {
  if (!relation.id || relation.matchId || !isCountedInvoice(invoice)) return;
  if (!isCountedTaxStatus(relation.taxInvoiceStatus)) return;
  const current = {
    id: invoice.id,
    no: invoice.invoiceNo,
    amount: invoice.totalAmount ?? invoice.total,
  };
  const other = {
    id: relation.id,
    no: relation.invoiceNo,
    amount: relation.totalAmount ?? 0,
  };
  if (relation.role !== "ADJUSTS" && relation.role !== "ADJUSTED_BY") return;
  const [adjusting, original] =
    relation.role === "ADJUSTS" ? [current, other] : [other, current];
  if (adjusting.amount === 0) return;
  return {
    pair: {
      adjustingInvoiceId: adjusting.id,
      originalInvoiceId: original.id,
      basis: "REFERENCE",
    },
    adjustingNo: adjusting.no,
    originalNo: original.no,
    amount: adjusting.amount,
  };
}
