import type { V2LinkedSelectFilter } from "@/v2/shared/components";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

/**
 * Khóa lọc đặc thù của API (`column_filters`): so đã thu (đã trả) với tổng, mọi trạng thái phiếu.
 * Thu tính riêng khách và bảo hiểm, nên một phiếu có thể vừa `PARTIAL` vừa `OVER`.
 */
export const GARAGE_RECEIVABLE_STATUS_KEY = "receivableStatus";
export const GARAGE_PAYABLE_STATUS_KEY = "payableStatus";

export enum GarageCasePaymentStatus {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
  OVER = "OVER",
}

const STATUSES = Object.values(GarageCasePaymentStatus);

const RECEIVABLE_FALLBACK: Record<GarageCasePaymentStatus, string> = {
  UNPAID: "Chưa thu",
  PARTIAL: "Thu 1 phần",
  PAID: "Đã thu hết",
  OVER: "Thu dư",
};
const PAYABLE_FALLBACK: Record<GarageCasePaymentStatus, string> = {
  UNPAID: "Chưa trả",
  PARTIAL: "Trả 1 phần",
  PAID: "Đã trả hết",
  OVER: "Trả dư",
};

/** Ô chọn "Tình trạng thu" của cột Tổng phải thu và "Tình trạng chi" của cột Tổng phải trả. */
export function garageCasePaymentStatusFilter(
  t: GarageCaseTranslate,
  kind: "receivable" | "payable",
): V2LinkedSelectFilter {
  const fallback =
    kind === "receivable" ? RECEIVABLE_FALLBACK : PAYABLE_FALLBACK;
  return {
    filterKey:
      kind === "receivable"
        ? GARAGE_RECEIVABLE_STATUS_KEY
        : GARAGE_PAYABLE_STATUS_KEY,
    placeholder:
      kind === "receivable"
        ? t("v2.garageCases.paymentStatus.receivableTitle", "Tình trạng thu")
        : t("v2.garageCases.paymentStatus.payableTitle", "Tình trạng chi"),
    multiple: true,
    options: STATUSES.map((status) => ({
      value: status,
      label: t(
        `v2.garageCases.paymentStatus.${kind}.${status}`,
        fallback[status],
      ),
    })),
  };
}
