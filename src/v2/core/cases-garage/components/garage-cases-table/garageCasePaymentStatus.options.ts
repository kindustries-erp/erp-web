import type { V2LinkedSelectFilter } from "@/v2/shared/components";
import type { GarageCaseTranslate } from "./GarageCaseColumns.type";

/** Cột có lọc tình trạng: cả phiếu, khách, bảo hiểm, phải trả. */
export type GarageCasePaymentStatusKind =
  | "receivable"
  | "customer"
  | "insurer"
  | "payable";

/** Khóa lọc đặc thù của API (`column_filters`), không trùng khóa cột. */
export const GARAGE_PAYMENT_STATUS_KEYS: Record<
  GarageCasePaymentStatusKind,
  string
> = {
  receivable: "receivableStatus",
  customer: "customerReceivableStatus",
  insurer: "insurerReceivableStatus",
  payable: "payableStatus",
};

/**
 * Khớp chữ trong ô: phiếu chưa hoàn thành chưa có số còn lại nên nằm riêng, không lẫn vào `UNPAID`. Thu dư tính
 * riêng khách và bảo hiểm, nên một phiếu có thể vừa `PARTIAL` vừa `OVER`.
 */
export enum GarageCasePaymentStatus {
  UNPAID = "UNPAID",
  PARTIAL = "PARTIAL",
  PAID = "PAID",
  OVER = "OVER",
  NOT_COMPLETED = "NOT_COMPLETED",
}

const { UNPAID, PARTIAL, PAID, OVER, NOT_COMPLETED } = GarageCasePaymentStatus;

/** API chỉ tính thu dư ở tổng cả phiếu; phải trả chỉ có ở phiếu đã ghi nhận chi phí. */
const STATUSES: Record<GarageCasePaymentStatusKind, GarageCasePaymentStatus[]> =
  {
    receivable: [UNPAID, PARTIAL, PAID, OVER, NOT_COMPLETED],
    customer: [UNPAID, PARTIAL, PAID, NOT_COMPLETED],
    insurer: [UNPAID, PARTIAL, PAID, NOT_COMPLETED],
    payable: [UNPAID, PARTIAL, PAID, OVER],
  };

const RECEIVABLE_FALLBACK: Record<GarageCasePaymentStatus, string> = {
  UNPAID: "Chưa thu",
  PARTIAL: "Thu một phần",
  PAID: "Đã thu đủ",
  OVER: "Thu dư",
  NOT_COMPLETED: "Chưa hoàn thành",
};
const PAYABLE_FALLBACK: Record<GarageCasePaymentStatus, string> = {
  UNPAID: "Chưa trả",
  PARTIAL: "Trả một phần",
  PAID: "Đã trả đủ",
  OVER: "Trả dư",
  NOT_COMPLETED: "Chưa hoàn thành",
};

/** Ô chọn "Tình trạng thu" của các cột phải thu và "Tình trạng chi" của cột Tổng phải trả. */
export function garageCasePaymentStatusFilter(
  t: GarageCaseTranslate,
  kind: GarageCasePaymentStatusKind,
): V2LinkedSelectFilter {
  const payable = kind === "payable";
  const group = payable ? "payable" : "receivable";
  const fallback = payable ? PAYABLE_FALLBACK : RECEIVABLE_FALLBACK;
  return {
    filterKey: GARAGE_PAYMENT_STATUS_KEYS[kind],
    placeholder: payable
      ? t("v2.garageCases.paymentStatus.payableTitle", "Tình trạng chi")
      : t("v2.garageCases.paymentStatus.receivableTitle", "Tình trạng thu"),
    multiple: true,
    options: STATUSES[kind].map((status) => ({
      value: status,
      label: t(
        `v2.garageCases.paymentStatus.${group}.${status}`,
        fallback[status],
      ),
    })),
  };
}
