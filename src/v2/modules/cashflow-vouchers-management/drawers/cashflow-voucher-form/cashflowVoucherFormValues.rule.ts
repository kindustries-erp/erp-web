import { toLocalDateTime } from "@/v2/shared/components/molecules/v2-date-time-picker/V2DateTimePicker.helper";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import type { CashflowLabelDraft } from "../cashflow-management-drawer/CashflowManagementDrawer.form.hook";
import type { CashflowManualForm } from "../cashflow-manual-drawer/CashflowManualDrawer.helper";

/** Giờ ghi trong form luôn là giờ VN, cùng quy ước với lúc tạo. */
const VN_ZONE = "Asia/Ho_Chi_Minh";

/** Dòng đã lưu và nhãn đang sửa, đổi sang giá trị của form chung. */
export const cashflowRecordFormValues = (
  record: CashflowManagementDetail,
  draft: CashflowLabelDraft,
): CashflowManualForm => ({
  accountId: record.bankAccountId ?? record.cashBookId,
  transactedAt: toLocalDateTime(new Date(record.transactedAt), VN_ZONE),
  direction: record.voucherType === "RECEIPT" ? "IN" : "OUT",
  amount: Math.abs(record.signedAmount),
  description: record.description ?? "",
  referenceNumber: record.referenceNumber ?? "",
  correspondentName: record.correspondentName ?? "",
  correspondentBank: record.correspondentBank,
  correspondentAccount: record.correspondentAccount ?? "",
  note: draft.note,
  partner: draft.partner,
  partnerLabel: draft.partnerLabel,
  branchIds: draft.branchIds,
  purpose: draft.purpose,
  invoiceStatus: draft.invoiceStatus,
});

/** Ô gốc bị khóa nên chỉ nhận phần nhãn quản trị. */
export const cashflowLabelPatchOf = (
  patch: Partial<CashflowManualForm>,
): Partial<CashflowLabelDraft> => {
  const { note, partner, partnerLabel, branchIds, purpose, invoiceStatus } =
    patch;
  const labels = {
    note,
    partner,
    partnerLabel,
    branchIds,
    purpose,
    invoiceStatus,
  };
  return Object.fromEntries(
    Object.entries(labels).filter(([, value]) => value !== undefined),
  );
};
