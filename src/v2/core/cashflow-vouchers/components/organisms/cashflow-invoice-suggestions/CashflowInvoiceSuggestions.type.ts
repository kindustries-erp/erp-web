export interface CashflowInvoiceSuggestionItem {
  invoiceId: string;
  code: string;
  invoiceNo: string | null;
  issueDate: string | null;
  amount: number;
  score: number;
  /** Mã lý do của API (`AMOUNT_EXACT`, `PARTNER`...). */
  reasons: string[];
}

export interface CashflowInvoiceSuggestionsProps {
  suggestions: CashflowInvoiceSuggestionItem[];
  loading?: boolean;
  /** Đang gắn một hóa đơn. */
  linking?: boolean;
  onLink: (invoiceId: string) => void;
}
