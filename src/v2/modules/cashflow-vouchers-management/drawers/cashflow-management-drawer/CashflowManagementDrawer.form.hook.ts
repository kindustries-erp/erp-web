import * as React from "react";
import { toPartnerSelectionPayload } from "@/v2/core/business-partners";
import {
  isPurposeAllowed,
  type CashflowClassification,
  type CashflowPurpose,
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
  classification: string | null;
  purpose: string | null;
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
  if (draft.classification !== initial.classification) {
    payload.cashflowClassification = draft.classification;
  }
  if (draft.purpose !== initial.purpose) {
    payload.cashflowPurpose = draft.purpose;
  }
  return payload;
};

/** Bản nháp nhãn quản trị của một dòng đang sửa. */
export function useCashflowLabelForm(record: CashflowManagementDetail) {
  const [initial] = React.useState(() => toCashflowLabelDraft(record));
  const [draft, setDraft] = React.useState(initial);
  const payload = toCashflowLabelPayload(initial, draft);

  const change = React.useCallback((patch: Partial<CashflowLabelDraft>) => {
    setDraft((current) => {
      const next = { ...current, ...patch };
      // Đổi phân loại mà mục đích cũ không còn hợp lệ thì bỏ mục đích.
      const allowed = isPurposeAllowed(
        next.classification as CashflowClassification | null,
        next.purpose as CashflowPurpose | null,
      );
      return allowed ? next : { ...next, purpose: null };
    });
  }, []);

  return {
    draft,
    change,
    payload,
    dirty: payload === null || Object.keys(payload).length > 0,
  };
}
