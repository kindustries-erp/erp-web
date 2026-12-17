export interface CashflowInvoiceSuggestionItem {
  invoiceId: string;
  code: string;
  invoiceNo: string | null;
  issueDate: string | null;
  amount: number;
  partnerName?: string | null;
  /** Chiều của hóa đơn: OUT bán ra, IN mua vào. */
  invoiceDirection?: "IN" | "OUT";
  /** 0 khi là kết quả tìm kiếm không có dấu hiệu khớp. */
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
  /** Chữ đang trong ô tìm (chưa cắt khoảng trắng); trống là đang xem gợi ý. */
  search: string;
  onSearchChange: (text: string) => void;
}
