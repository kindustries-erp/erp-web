/** Phiếu thu chi V2 dạng lõi dùng để hiển thị (module ánh xạ từ API). Tiền là number. */
export type CashflowVoucherType = "RECEIPT" | "PAYMENT";

export enum CashflowVoucherStatus {
  EXPECTED = "EXPECTED",
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  PAID = "PAID",
  CANCELLED = "CANCELLED",
}

/** Thông tin chuyển khoản dựng VietQR lưu trên phiếu (null khi chưa nhập). */
export interface CashflowVoucherQrFields {
  qrCompanyAccountId?: string | null;
  qrBankBin?: string | null;
  qrBankCode?: string | null;
  qrAccountNumber?: string | null;
  qrAccountName?: string | null;
  qrTransferContent?: string | null;
}

/** Một đối tượng thu chi trong danh bạ (gợi ý khi nhập); số TK null khi chỉ có tên. */
export interface CashflowPartnerSuggestion {
  id: string;
  name: string;
  payerType: string | null;
  bankBin: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  accountName: string | null;
  useCount: number;
  lastUsedAt: string | null;
}

export interface CashflowVoucherRecord extends CashflowVoucherQrFields {
  id: string;
  voucherCode: string;
  voucherType: CashflowVoucherType;
  /** Một giá trị của `CashflowVoucherStatus`; mã lạ hiện nguyên văn. */
  status: string;
  /** `YYYY-MM-DD` */
  transDate: string;
  amount: number;
  caseId: string | null;
  caseCode?: string | null;
  licensePlate: string | null;
  paymentMethod: string | null;
  paymentContent: string | null;
  partnerName: string | null;
  payerType: string;
  note: string | null;
  source: string;
  createdBy: string | null;
  createdAt: string;
  /** Mã cảnh báo nghi nhập sai (`SUSPECT_VOUCHER_*`). */
  warnings?: string[];
}

/** Số tổng của kỳ; phiếu đã hủy không tính. */
export interface CashflowDashboardSummary {
  receiptPaid: number;
  paymentPaid: number;
  netPaid: number;
  receiptExpected: number;
  paymentExpected: number;
  voucherCount: number;
}

/** Một dòng phiếu trừ vào khoản nợ; có `reversedAt` là đã đảo. */
export interface CashflowVoucherAllocation {
  id: string;
  debtId: string;
  caseCode: string | null;
  licensePlate: string | null;
  direction: "RECEIVABLE" | "PAYABLE";
  partyCode: string;
  partyName: string | null;
  amount: number;
  transDate: string | null;
  reversedAt: string | null;
  reversalOfId: string | null;
}

export interface CashflowDuplicateItem {
  id: string;
  voucherCode: string;
  voucherType: string;
  amount: number;
  transDate: string;
  licensePlate: string | null;
  caseCode: string | null;
  partnerName: string | null;
}

export interface CashflowDuplicateResult {
  nearbyDate: { items: CashflowDuplicateItem[]; total: number };
  sameCase: { items: CashflowDuplicateItem[]; total: number };
  samePlate: { items: CashflowDuplicateItem[]; total: number };
}
