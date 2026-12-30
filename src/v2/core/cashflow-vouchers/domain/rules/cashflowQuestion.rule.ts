import type {
  CashflowAnswerChoice,
  CashflowAnswerInvoice,
  CashflowAnswerVerdict,
} from "../types/cashflowQuestion.types";

export type CashflowAnswerTone = "ok" | "warn" | "muted";

/** Mức độ của kết luận: đã xong, còn việc phải làm, hoặc không cần làm gì. */
export const CASHFLOW_ANSWER_TONE: Record<
  CashflowAnswerVerdict,
  CashflowAnswerTone
> = {
  CANCELLED: "muted",
  NETTED_FULL: "ok",
  NETTED_PARTIAL: "warn",
  LINKED_NOT_NETTED: "warn",
  NO_INVOICE_NEEDED: "muted",
  INVOICE_PENDING: "warn",
  NOT_LINKED: "warn",
};

/** Mã hiện cho người dùng, cùng quy ước với bảng và drawer dòng tiền. */
export const answerLineCode = (
  line: Pick<CashflowAnswerChoice, "referenceNumber" | "voucherCode">,
): string => line.referenceNumber || line.voucherCode;

/** Số hóa đơn kèm ký hiệu, vd. `C26T-45`. */
export const answerInvoiceLabel = (
  invoice: Pick<CashflowAnswerInvoice, "serialNo" | "invoiceNo">,
): string =>
  [invoice.serialNo, invoice.invoiceNo].filter(Boolean).join("-") || "–";
