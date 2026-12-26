import type {
  DebtDiagnosisCase,
  DebtDiagnosisInvoiceStatus,
  DebtDiagnosisPartyResult,
  DebtDiagnosisReceipt,
  DebtDiagnosisVerdict,
} from "../types/debtDiagnosis.types";

export type DebtDiagnosisTone = "ok" | "warn" | "bad" | "info";

const VERDICT_TONE: Record<DebtDiagnosisVerdict, DebtDiagnosisTone> = {
  NOT_CHECKED: "info",
  PAID: "ok",
  PAID_NO_EVIDENCE: "warn",
  OVERPAID: "warn",
  UNDERPAID: "bad",
  UNDERPAID_NO_EVIDENCE: "bad",
  UNPAID: "bad",
  MONEY_FOUND_EXACT: "warn",
  MONEY_FOUND_LESS: "warn",
  MONEY_FOUND_MORE: "warn",
};

const INVOICE_TONE: Record<DebtDiagnosisInvoiceStatus, DebtDiagnosisTone> = {
  OK: "ok",
  MISMATCH: "bad",
  MISSING: "bad",
  NOT_REQUIRED: "info",
};

export const debtVerdictTone = (verdict: DebtDiagnosisVerdict) =>
  VERDICT_TONE[verdict];
export const debtInvoiceTone = (status: DebtDiagnosisInvoiceStatus) =>
  INVOICE_TONE[status];

/** "2026-10-20" → "20/10/2026". */
export const formatDiagnosisDate = (day: string | null): string =>
  day ? day.slice(0, 10).split("-").reverse().join("/") : "";

/** Lệch tối đa khi so tiền (VND), khớp API. */
const TOLERANCE = 1;

/** Số còn phải thu của một bên theo sổ nợ; âm khi thu dư. */
export const debtPartyDue = (p: DebtDiagnosisPartyResult): number =>
  p.difference + p.foundAmount;

export type DebtReceiptStep = "NONE" | "SHORT" | "FULL" | "OVER";
export type DebtBankStep =
  | "SKIPPED"
  | "UNLINKED"
  | "FOUND"
  | "EMPTY"
  | "CASH"
  | "LINKED";

/** Bước 2 của bảng kiểm: phiếu thu đã ghi so với số phải thu. */
export function debtReceiptStep(p: DebtDiagnosisPartyResult): DebtReceiptStep {
  const due = debtPartyDue(p);
  if (due < -TOLERANCE) return "OVER";
  if (due <= TOLERANCE) return "FULL";
  return p.paid <= TOLERANCE ? "NONE" : "SHORT";
}

/** Phiếu thu "đã thu" chưa gắn dòng sao kê (kể cả khi có dòng khớp để gắn). */
export const isDebtReceiptUnlinked = (r: DebtDiagnosisReceipt): boolean =>
  r.evidence === "NONE" || r.evidence === "MATCHED";

/** Bước 3 của bảng kiểm: phiếu thu đã gắn sao kê chưa, sao kê có tiền chưa ghi phiếu thu không. */
export function debtBankStep(
  p: DebtDiagnosisPartyResult,
  invoice: DebtDiagnosisInvoiceStatus,
): DebtBankStep {
  if (invoice === "NOT_REQUIRED") return "SKIPPED";
  if (p.receipts.some(isDebtReceiptUnlinked)) return "UNLINKED";
  if (p.foundAmount > TOLERANCE) return "FOUND";
  if (!p.receipts.length) return "EMPTY";
  return p.receipts.every((r) => r.evidence === "NOT_BANK") ? "CASH" : "LINKED";
}

const RECEIPT_STEP_TONE: Record<DebtReceiptStep, DebtDiagnosisTone> = {
  NONE: "bad",
  SHORT: "bad",
  FULL: "ok",
  OVER: "warn",
};
const BANK_STEP_TONE: Record<DebtBankStep, DebtDiagnosisTone> = {
  SKIPPED: "info",
  UNLINKED: "warn",
  FOUND: "warn",
  EMPTY: "info",
  CASH: "info",
  LINKED: "ok",
};
export const debtReceiptStepTone = (step: DebtReceiptStep) =>
  RECEIPT_STEP_TONE[step];
export const debtBankStepTone = (step: DebtBankStep) => BANK_STEP_TONE[step];

/** Hóa đơn sai hoặc thiếu: phải sửa hóa đơn trước, chưa xét tiền. */
export const isDebtInvoiceBlocking = (status: DebtDiagnosisInvoiceStatus) =>
  status === "MISMATCH" || status === "MISSING";

/** Phiếu còn việc cho người đối soát: hóa đơn chưa đúng, hoặc có bên chưa "đã thu đủ, đủ bằng chứng". */
export const debtCaseNeedsAction = (c: DebtDiagnosisCase): boolean =>
  isDebtInvoiceBlocking(c.invoice.status) ||
  c.parties.some((p) => p.verdict !== "PAID");

/** Phiếu cần xử lý đứng trước, giữ nguyên thứ tự trong từng nhóm. */
export const sortDebtDiagnosisCases = (
  cases: DebtDiagnosisCase[],
): DebtDiagnosisCase[] =>
  [...cases].sort(
    (a, b) => Number(debtCaseNeedsAction(b)) - Number(debtCaseNeedsAction(a)),
  );

/** Kết luận có "việc cần làm" riêng cho từng bên. Hóa đơn sai thì việc cần làm nằm ở cấp phiếu. */
export const debtPartyTodo = (
  verdict: DebtDiagnosisVerdict,
): Exclude<DebtDiagnosisVerdict, "PAID" | "NOT_CHECKED"> | null =>
  verdict === "PAID" || verdict === "NOT_CHECKED" ? null : verdict;
