import type {
  DebtDiagnosisBankLine,
  DebtDiagnosisPartyResult,
} from "../types/debtDiagnosis.types";

/** Dòng tiền chưa có phiếu thu nào dùng; một dòng chỉ lập một phiếu thu. */
export const isDebtLineUnused = (line: DebtDiagnosisBankLine): boolean =>
  line.receiptCodes.length === 0;

/** Bên trả còn nợ (bỏ qua lệch 1 đồng). Hết nợ thì không còn gì để chia cho phiếu dịch vụ này. */
export const isDebtPartyOwing = (party: DebtDiagnosisPartyResult): boolean =>
  party.outstanding > 1;

/** Nội dung chuyển khoản chưa đủ để chắc là tiền của phiếu này. Người dùng đã xác nhận thì không nhắc nữa. */
export function debtLineCaution(
  line: DebtDiagnosisBankLine,
): "weak" | "otherPlate" | null {
  if (line.confirmation || line.strength !== "POSSIBLE") return null;
  return line.signals.includes("OTHER_PLATE") ? "otherPlate" : "weak";
}
