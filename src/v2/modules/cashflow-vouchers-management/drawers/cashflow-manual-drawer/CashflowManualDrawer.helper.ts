import { toPartnerSelectionPayload } from "@/v2/core/business-partners";
import {
  classificationOf,
  isCashflowAccountNumberInvalid,
  isPurposeAllowedForDirection,
} from "@/v2/core/cashflow-vouchers";
import type { CashflowInvoiceStatus } from "@/v2/core/cashflow-vouchers";
import type {
  CashflowManualCreatePayload,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";

export interface CashflowManualForm {
  accountId: string | null;
  /** `yyyy-MM-ddTHH:mm` theo giờ VN. */
  transactedAt: string;
  direction: "IN" | "OUT";
  amount: number | null;
  description: string;
  referenceNumber: string;
  correspondentName: string;
  /** Mã ngân hàng và số tài khoản nhận, chỉ dùng cho tiền ra của ngân hàng. */
  correspondentBank: string | null;
  correspondentAccount: string;
  note: string;
  partner: string | null;
  partnerLabel: string | null;
  branchIds: string[];
  /** Mục đích B03; nhóm do server suy ra. */
  purpose: string | null;
  /** Trạng thái hóa đơn; null là chưa khai. */
  invoiceStatus: CashflowInvoiceStatus | null;
}

export type CashflowManualFieldError =
  | "accountId"
  | "transactedAt"
  | "amount"
  | "purpose"
  | "correspondentAccount";

export const emptyCashflowManualForm = (
  transactedAt = "",
  accountId: string | null = null,
): CashflowManualForm => ({
  accountId,
  transactedAt,
  direction: "IN",
  amount: null,
  description: "",
  referenceNumber: "",
  correspondentName: "",
  correspondentBank: null,
  correspondentAccount: "",
  note: "",
  partner: null,
  partnerLabel: null,
  branchIds: [],
  purpose: null,
  invoiceStatus: null,
});

/** Trường lỗi đầu tiên, hoặc `null` nếu hợp lệ. Mục đích phải dùng được cho chiều thu/chi (như API). */
export const validateCashflowManualForm = (
  form: CashflowManualForm,
): CashflowManualFieldError | null => {
  if (!form.accountId) return "accountId";
  if (!form.transactedAt) return "transactedAt";
  if (!form.amount || form.amount <= 0) return "amount";
  if (!isPurposeAllowedForDirection(form.purpose, form.direction)) {
    return "purpose";
  }
  if (
    form.direction === "OUT" &&
    isCashflowAccountNumberInvalid(form.correspondentAccount)
  ) {
    return "correspondentAccount";
  }
  return null;
};

/** Đổi chiều thu/chi mà mục đích cũ không còn dùng được thì bỏ mục đích. */
export const patchCashflowManualForm = (
  current: CashflowManualForm,
  patch: Partial<CashflowManualForm>,
): CashflowManualForm => {
  const next = { ...current, ...patch };
  return isPurposeAllowedForDirection(next.purpose, next.direction)
    ? next
    : { ...next, purpose: null };
};

export const isCashflowManualFormDirty = (
  form: CashflowManualForm,
  initial: CashflowManualForm,
) => JSON.stringify(form) !== JSON.stringify(initial);

const text = (value: string) => value.trim() || undefined;

/** Form → payload API; ngày giờ nhập theo giờ VN nên gắn `+07:00`. */
export const toCashflowManualPayload = (
  form: CashflowManualForm,
  sourceType: CashflowSourceType,
): CashflowManualCreatePayload => {
  const picked = toPartnerSelectionPayload(form.partner, "IN");
  const hasReceiver = sourceType === "BANK" && form.direction === "OUT";
  return {
    sourceType,
    ...(sourceType === "BANK"
      ? { bankAccountId: form.accountId as string }
      : { cashBookId: form.accountId as string }),
    transactedAt: new Date(`${form.transactedAt}:00+07:00`).toISOString(),
    direction: form.direction,
    amount: form.amount as number,
    description: text(form.description),
    referenceNumber: text(form.referenceNumber),
    correspondentName: text(form.correspondentName),
    ...(hasReceiver && {
      correspondentBank: form.correspondentBank ?? undefined,
      correspondentAccount: text(form.correspondentAccount),
    }),
    note: text(form.note),
    partnerId:
      "partnerId" in picked ? (picked.partnerId ?? undefined) : undefined,
    branchIds: form.branchIds.length ? form.branchIds : undefined,
    cashflowClassification: classificationOf(form.purpose) ?? undefined,
    cashflowPurpose: form.purpose ?? undefined,
    invoiceStatus: form.invoiceStatus ?? undefined,
  };
};
