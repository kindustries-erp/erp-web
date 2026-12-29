import type { InvoiceRelation, InvoiceRow } from "../invoice.types";
import { isCountedInvoice } from "./invoiceAmount.rule";

/** Hóa đơn gốc mà hóa đơn điều chỉnh này đã ghép vào; `undefined` = chưa ghép. */
export const matchedOriginalOf = (
  row: Pick<InvoiceRow, "relations">,
): InvoiceRelation | undefined =>
  row.relations?.find((item) => item.role === "ADJUSTS" && item.matchId);

/** Hóa đơn theo dõi công nợ riêng: còn hiệu lực và không phải bản điều chỉnh đã ghép. */
export const hasOwnDebt = (invoice: InvoiceRow): boolean =>
  isCountedInvoice(invoice) && !matchedOriginalOf(invoice);

/** Hóa đơn bị hóa đơn này thay thế, kèm phần chênh so với giá trị cũ (không rõ giá trị cũ thì `null`). */
export function replacedInvoiceOf(
  row: Pick<InvoiceRow, "relations" | "totalAmount" | "total">,
): { invoiceNo: string; difference: number | null } | undefined {
  const old = row.relations?.find((item) => item.role === "REPLACES");
  if (!old) return undefined;
  return {
    invoiceNo: old.invoiceNo,
    difference:
      old.totalAmount == null
        ? null
        : (row.totalAmount ?? row.total) - old.totalAmount,
  };
}

/** Hóa đơn thay thế cho hóa đơn này và có trong hệ thống. */
export const replacementOf = (
  row: Pick<InvoiceRow, "relations">,
): (InvoiceRelation & { id: string }) | undefined =>
  row.relations?.find(
    (item): item is InvoiceRelation & { id: string } =>
      item.role === "REPLACED_BY" && Boolean(item.id),
  );

/** Điều chỉnh làm đổi số tiền mà chưa ghép vào hóa đơn gốc nào. */
export const isAdjustmentUnmatched = (
  row: Pick<
    InvoiceRow,
    "relations" | "taxInvoiceStatus" | "totalAmount" | "total"
  >,
): boolean => {
  const total = row.totalAmount ?? row.total;
  const adjusting = String(row.taxInvoiceStatus ?? "") === "3" || total < 0;
  const ended = ["4", "6"].includes(String(row.taxInvoiceStatus ?? ""));
  return adjusting && !ended && total !== 0 && !matchedOriginalOf(row);
};

export interface InvoiceDebt {
  total: number;
  adjustment: number;
  effective: number;
  paid: number;
  remaining: number;
  overpaid: number;
}

/**
 * Các số công nợ của một hóa đơn. Server tính sẵn; dữ liệu mẫu thiếu trường thì suy ra theo cùng công thức:
 * sau điều chỉnh = tổng + điều chỉnh, còn lại = sau điều chỉnh − đã thu/chi.
 */
export function resolveInvoiceDebt(row: InvoiceRow): InvoiceDebt {
  const total = row.totalAmount ?? row.total;
  const adjustment = row.adjustmentAmount ?? 0;
  const effective = row.effectiveAmount ?? total + adjustment;
  const paid = row.netOffAmount ?? row.paid;
  const open = effective - paid;
  return {
    total,
    adjustment,
    effective,
    paid,
    remaining:
      row.remainingAmount ??
      (total < 0 ? Math.min(0, open) : Math.max(0, open)),
    overpaid: row.overpaidAmount ?? (total < 0 ? 0 : Math.max(0, -open)),
  };
}

/** Số có dấu cộng khi dương, dùng cho phần điều chỉnh và phần chênh. */
export const formatSignedAmount = (
  value: number,
  maximumFractionDigits = 2,
): string =>
  `${value > 0 ? "+" : ""}${value.toLocaleString("vi-VN", { maximumFractionDigits })}`;
