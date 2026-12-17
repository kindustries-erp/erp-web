import {
  GARAGE_COMMISSION_PAYMENT_CONTENTS,
  PAYMENT_CONTENT_GENERAL_COMMISSION,
  PAYMENT_CONTENT_OUTSIDE_CASE,
} from "../../../utils/garageCashflowCatalog";
import type { GarageCashflowVoucher } from "../../../api/garageCashflowApi";
import type { GarageVoucherRuleState } from "../../../utils/garageCashflowVoucherRules";

/** Một dòng `commissionStatus` của `cases/:id/financial-summary`. */
export interface CaseCommissionStatus {
  voucherContent: string;
  amount: number;
  paid: number;
}

export type CommissionVoucherWarning =
  | { code: "missing"; content: string }
  | { code: "over"; remaining: number };

export const isCommissionVoucher = (state: GarageVoucherRuleState): boolean =>
  state.voucherType === "PAYMENT" &&
  state.paymentStatus !== "CANCELLED" &&
  GARAGE_COMMISSION_PAYMENT_CONTENTS.includes(state.paymentContent ?? "");

/** Số của chính phiếu đang sửa đã nằm trong `paid` thì được trừ ra trước khi so. */
function ownPaidAmount(
  state: GarageVoucherRuleState,
  stored?: GarageCashflowVoucher | null,
): number {
  const counted =
    stored?.voucherType === "PAYMENT" &&
    stored.paymentStatus === "PAID" &&
    stored.caseId === state.caseId &&
    stored.paymentContent === state.paymentContent;
  return counted ? Number(stored?.amount) || 0 : 0;
}

/** `statuses` chưa tải được (hoặc API chưa trả) thì không cảnh báo. */
export function getCommissionVoucherWarning(
  state: GarageVoucherRuleState,
  statuses: readonly CaseCommissionStatus[] | undefined,
  stored?: GarageCashflowVoucher | null,
): CommissionVoucherWarning | null {
  if (!statuses || !state.caseId || !isCommissionVoucher(state)) return null;
  const content = state.paymentContent as string;
  const status = statuses.find((row) => row.voucherContent === content);
  if (!status) return { code: "missing", content };
  const paidByOthers = status.paid - ownPaidAmount(state, stored);
  const remaining = Math.max(0, status.amount - paidByOthers);
  return (Number(state.amount) || 0) - remaining > 1
    ? { code: "over", remaining }
    : null;
}

type Translate = (key: string, fallback?: string) => string;

export function formatCommissionVoucherWarning(
  warning: CommissionVoucherWarning,
  t: Translate,
): string {
  if (warning.code === "missing") {
    return t(
      "garage:cashflowDrawer.commissionMissingWarning",
      'Phiếu dịch vụ này không có khoản "{{content}}" trên KGara.',
    ).replace("{{content}}", warning.content);
  }
  return t(
    "garage:cashflowDrawer.commissionOverWarning",
    "Chi vượt hoa hồng còn lại ({{remaining}} đ). Phần vượt không được tính là hoa hồng đã trả.",
  ).replace("{{remaining}}", warning.remaining.toLocaleString("vi-VN"));
}

/** Gợi ý cố định theo nội dung chi, hiện khi không có cảnh báo nào khác. */
export function getPaymentContentUsageHint(
  content: string | null | undefined,
  t: Translate,
): string | undefined {
  if (content === PAYMENT_CONTENT_OUTSIDE_CASE) {
    return t(
      "garage:cashflowDrawer.contentOutsideCaseHint",
      "Dùng khi chi cho phiếu dịch vụ nhưng khoản này không nằm trong chi phí phiếu: không tính vào đã chi, còn phải trả; ghi vào giá vốn.",
    );
  }
  if (content === PAYMENT_CONTENT_GENERAL_COMMISSION) {
    return t(
      "garage:cashflowDrawer.contentGeneralCommissionHint",
      "HH chung tạm đứng ngoài công nợ phải trả: phiếu được ghi nhận nhưng không trừ công nợ.",
    );
  }
  return undefined;
}
