import { toPartnerSelectionPayload } from "@/v2/core/business-partners";
import {
  classificationOf,
  isPurposeAllowedForDirection,
  type CashflowDirection,
} from "@/v2/core/cashflow-vouchers";
import {
  invoiceStatusOf,
  type CashflowInvoiceStatus,
} from "@/v2/core/cashflow-vouchers";
import type {
  CashflowManagementDetail,
  CashflowManagementUpdatePayload,
} from "../../api/dtos/cashflowManagement.dto";

export interface CashflowLabelDraft {
  note: string;
  /** Giá trị mã hóa của ô chọn đối tượng (`master:<id>`). */
  partner: string | null;
  partnerLabel: string | null;
  branchIds: string[];
  /** Chỉ để hiển thị: luôn suy từ `purpose`. */
  classification: string | null;
  purpose: string | null;
  /** Trạng thái hóa đơn; null là chưa khai. */
  invoiceStatus: CashflowInvoiceStatus | null;
}

export const toCashflowLabelDraft = (
  record: CashflowManagementDetail,
): CashflowLabelDraft => ({
  note: record.note ?? "",
  partner: record.partnerId ? `master:${record.partnerId}` : null,
  partnerLabel: record.partnerMasterName ?? record.partnerName,
  branchIds: record.branchIds,
  classification: record.cashflowClassification,
  purpose: record.cashflowPurpose,
  invoiceStatus: invoiceStatusOf(record),
});

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/**
 * Chỉ gửi trường đã đổi. `null` khi đối tượng chọn từ hóa đơn chưa có trong danh mục,
 * vì API dòng tiền chỉ nhận `partnerId`.
 */
export const toCashflowLabelPayload = (
  initial: CashflowLabelDraft,
  draft: CashflowLabelDraft,
): CashflowManagementUpdatePayload | null => {
  const payload: CashflowManagementUpdatePayload = {};
  if (draft.note !== initial.note) payload.note = draft.note.trim() || null;
  if (draft.partner !== initial.partner) {
    const picked = toPartnerSelectionPayload(draft.partner, "IN");
    if (!("partnerId" in picked)) return null;
    payload.partnerId = picked.partnerId;
  }
  if (!sameIds(draft.branchIds, initial.branchIds)) {
    payload.branchIds = draft.branchIds;
  }
  if (draft.purpose !== initial.purpose) {
    payload.cashflowPurpose = draft.purpose;
  }
  if (draft.invoiceStatus !== initial.invoiceStatus) {
    payload.invoiceStatus = draft.invoiceStatus;
  }
  return payload;
};

/**
 * Nhóm luôn theo mục đích (B03). Mục đích không dùng được cho chiều thu/chi của dòng thì bỏ.
 */
export const applyCashflowLabelPatch = (
  draft: CashflowLabelDraft,
  patch: Partial<CashflowLabelDraft>,
  direction?: CashflowDirection,
): CashflowLabelDraft => {
  const next = { ...draft, ...patch };
  const purpose =
    direction && !isPurposeAllowedForDirection(next.purpose, direction)
      ? null
      : next.purpose;
  return {
    ...next,
    purpose,
    classification: purpose ? classificationOf(purpose) : next.classification,
  };
};
