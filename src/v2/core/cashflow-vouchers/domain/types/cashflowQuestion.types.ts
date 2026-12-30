import type { CashflowMoneySource } from "./cashflowOverview.types";

/** Kết luận về hóa đơn của một dòng tiền, khớp `CASHFLOW_ANSWER_VERDICTS` của API. */
export const CASHFLOW_ANSWER_VERDICTS = [
  "CANCELLED",
  "NETTED_FULL",
  "NETTED_PARTIAL",
  "LINKED_NOT_NETTED",
  "NO_INVOICE_NEEDED",
  "INVOICE_PENDING",
  "NOT_LINKED",
] as const;

export type CashflowAnswerVerdict = (typeof CASHFLOW_ANSWER_VERDICTS)[number];

export interface CashflowAnswerChoice {
  id: string;
  /** Mã duy nhất, dùng để hỏi tiếp đúng dòng. */
  voucherCode: string;
  /** Mã giao dịch hiện trên màn hình, có thể trùng. */
  referenceNumber: string | null;
  sourceType: CashflowMoneySource;
  direction: "IN" | "OUT";
  /** `yyyy-MM-dd` */
  transDate: string;
  amount: number;
  partnerName: string | null;
}

export interface CashflowAnswerInvoice {
  invoiceId: string;
  invoiceNo: string | null;
  serialNo: string | null;
  nettedAmount: number;
}

export interface CashflowAnswerLine extends CashflowAnswerChoice {
  accountName: string | null;
  description: string | null;
  verdict: CashflowAnswerVerdict;
  nettedAmount: number;
  unnettedAmount: number;
  invoices: CashflowAnswerInvoice[];
  garageVouchers: {
    id: string;
    voucherCode: string;
    licensePlate: string | null;
  }[];
}

export type CashflowAnswer =
  | { type: "LINE"; line: CashflowAnswerLine }
  | { type: "CHOICES"; total: number; choices: CashflowAnswerChoice[] }
  | { type: "NOT_FOUND" };

/** Module cung cấp; core không biết đường dẫn API. */
export interface CashflowQuestionApi {
  ask: (question: string) => Promise<CashflowAnswer>;
}
