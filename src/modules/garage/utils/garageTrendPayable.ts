import type { GarageTrendItem } from "../api/garageDashboardApi";

type PayableFields = Pick<
  GarageTrendItem,
  | "cost"
  | "costWithInvoice"
  | "costNoInvoice"
  | "payableTotal"
  | "payableTotalWithInvoice"
  | "payableTotalNoInvoice"
>;

/**
 * Tổng phải trả của một tháng: `payableTotal` (cùng số thẻ công nợ), API cũ chưa có thì lùi về `cost`.
 * `cost` vẫn là chi phí đủ (gồm HH chung), chỉ dùng cho lãi gộp.
 */
export function payableTotalOf(item: Partial<PayableFields>): number {
  return item.payableTotal ?? item.cost ?? 0;
}

export function payableTotalByInvoice(item: Partial<PayableFields>): {
  withInvoice: number;
  noInvoice: number;
} {
  return {
    withInvoice: item.payableTotalWithInvoice ?? item.costWithInvoice ?? 0,
    noInvoice: item.payableTotalNoInvoice ?? item.costNoInvoice ?? 0,
  };
}
