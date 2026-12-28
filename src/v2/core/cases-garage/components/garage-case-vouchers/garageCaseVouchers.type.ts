/** Phần tiền của một phiếu dịch vụ trong phiếu thu chi. */
export interface GarageCaseVoucherShare {
  /** Phần thường, không gồm `otherAmount`. */
  amount: number;
  /** Khác của phiếu này: không trừ công nợ. */
  otherAmount: number;
  otherNote: string | null;
}

/** Một phiếu thu chi garage V2 của phiếu dịch vụ, dạng core cần để hiển thị (module ánh xạ từ API). */
export interface GarageCaseVoucherItem {
  id: string;
  voucherCode: string;
  voucherType: "RECEIPT" | "PAYMENT";
  /** EXPECTED, PENDING, APPROVED, PAID, CANCELLED; mã lạ hiện nguyên văn. */
  status: string;
  /** `YYYY-MM-DD` hoặc ISO */
  transDate: string;
  /** Số tiền cả phiếu thu chi. */
  amount: number;
  /** Phần của phiếu dịch vụ đang xem; không có thì cả phiếu thuộc phiếu dịch vụ này. */
  caseShare?: GarageCaseVoucherShare | null;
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
  /** Phần Khác đã thu, đã chi, không nằm trong hai số đầu. */
  receiptOther: number;
  paymentOther: number;
}
