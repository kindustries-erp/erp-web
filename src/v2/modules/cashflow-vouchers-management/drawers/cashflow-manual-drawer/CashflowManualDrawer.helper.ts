import { toPartnerSelectionPayload } from "@/v2/core/business-partners";
import {
  isPurposeAllowed,
  type CashflowClassification,
  type CashflowPurpose,
} from "@/v2/core/cashflow-vouchers";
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
  note: string;
  partner: string | null;
  partnerLabel: string | null;
  branchIds: string[];
  classification: string | null;
  purpose: string | null;
  /** Có hóa đơn hay không; null là chưa xác định */
  hasInvoice: boolean | null;
}

export type CashflowManualFieldError =
  | "accountId"
  | "transactedAt"
  | "amount"
  | "classification";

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
  note: "",
  partner: null,
  partnerLabel: null,
  branchIds: [],
  classification: null,
  purpose: null,
  hasInvoice: null,
});

/** Trường lỗi đầu tiên, hoặc `null` nếu hợp lệ. Phân loại và mục đích phải đi cặp (như API). */
export const validateCashflowManualForm = (
  form: CashflowManualForm,
): CashflowManualFieldError | null => {
  if (!form.accountId) return "accountId";
  if (!form.transactedAt) return "transactedAt";
  if (!form.amount || form.amount <= 0) return "amount";
  if (!!form.classification !== !!form.purpose) return "classification";
  return null;
};

/** Đổi phân loại mà mục đích cũ không còn hợp lệ thì bỏ mục đích. */
export const patchCashflowManualForm = (
  current: CashflowManualForm,
  patch: Partial<CashflowManualForm>,
): CashflowManualForm => {
  const next = { ...current, ...patch };
  return isPurposeAllowed(
    next.classification as CashflowClassification | null,
    next.purpose as CashflowPurpose | null,
  )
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
    note: text(form.note),
    partnerId:
      "partnerId" in picked ? (picked.partnerId ?? undefined) : undefined,
    branchIds: form.branchIds.length ? form.branchIds : undefined,
    cashflowClassification: form.classification ?? undefined,
    cashflowPurpose: form.purpose ?? undefined,
    hasInvoice: form.hasInvoice ?? undefined,
  };
};
