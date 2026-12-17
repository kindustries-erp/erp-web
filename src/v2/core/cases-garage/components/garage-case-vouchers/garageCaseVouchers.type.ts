/** Một phiếu thu chi garage V2 của phiếu dịch vụ, dạng core cần để hiển thị (module ánh xạ từ API). */
export interface GarageCaseVoucherItem {
  id: string;
  voucherCode: string;
  voucherType: "RECEIPT" | "PAYMENT";
  /** EXPECTED, PENDING, APPROVED, PAID, CANCELLED; mã lạ hiện nguyên văn. */
  status: string;
  /** `YYYY-MM-DD` hoặc ISO */
  transDate: string;
  amount: number;
  /** KH hoặc BH */
  payerType: string | null;
  partnerName: string | null;
  /** Mã cảnh báo nghi nhập sai (`SUSPECT_VOUCHER_*`) API tính theo mọi phiếu của phiếu dịch vụ. */
  warnings?: string[];
}

/** Tổng theo phiếu thu chi; phiếu đã hủy không tính. */
export interface GarageCaseVoucherTotals {
  receiptPaid: number;
  paymentPaid: number;
  /** Phiếu thu chưa thu xong (dự thu, chờ duyệt, đã duyệt). */
  receiptPending: number;
  paymentPending: number;
}
