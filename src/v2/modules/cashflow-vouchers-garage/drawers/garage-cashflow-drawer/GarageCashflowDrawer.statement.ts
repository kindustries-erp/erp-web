import {
  defaultGarageVoucherContent,
  isCaseSplitOverBalance,
  remainingCaseSplit,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
  type GarageVoucherCaseSplitItem,
} from "@/v2/core/cases-garage";
import type { GarageCashflowStatementSource } from "./GarageCashflowDrawer.type";

/** Ô lấy theo dòng tiền: sửa thì phiếu thu lệch sao kê, nên chỉ đọc. */
export const STATEMENT_LOCKED_FIELDS = [
  "voucherType",
  "amount",
  "transDate",
  "paymentMethod",
] as const satisfies readonly (keyof GarageCaseVoucherDraft)[];

/** Phần nháp phiếu thu lấy theo dòng tiền. */
export const statementDraft = (
  source: GarageCashflowStatementSource,
): Partial<GarageCaseVoucherDraft> => ({
  transDate: source.date,
  paymentMethod: source.isCash ? "Tiền mặt" : "Chuyển khoản",
  payerType: source.payerType,
  partnerName: source.partnerName,
  paymentContent: defaultGarageVoucherContent("RECEIPT", source.payerType),
});

/** Quy tắc riêng của phiếu thu lập từ dòng tiền, khớp API `debt-diagnosis-garage/receipts`. */
export function validateStatementReceipt(
  draft: GarageCaseVoucherDraft,
  splits: GarageVoucherCaseSplitItem[],
  debt: GarageCashflowStatementSource["debt"],
): { errors: GarageCaseVoucherErrors; splitError: string | null } {
  const errors: GarageCaseVoucherErrors = {};
  if (!draft.partnerName.trim()) errors.partnerName = "required";
  if (!splits.some((s) => s.caseId))
    return { errors, splitError: "STATEMENT_CASE" };
  if (remainingCaseSplit(draft.amount, splits) > 1 && !draft.note.trim())
    errors.note = "restNote";
  // Phiếu DV đang xem biết số nợ từng bên; phiếu chọn thêm chỉ biết tổng, phần từng bên do API kiểm.
  const partyDebt = debt[draft.payerType === "BH" ? "BH" : "KH"];
  const isOver = (s: GarageVoucherCaseSplitItem) =>
    s.caseId === debt.caseId
      ? Number(s.amount ?? 0) > partyDebt + 1
      : isCaseSplitOverBalance(s);
  return {
    errors,
    splitError: splits.some(isOver) ? "STATEMENT_OVER" : null,
  };
}
