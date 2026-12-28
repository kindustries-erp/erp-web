/**
 * Phiếu thu chi garage V2 của một phiếu dịch vụ (khớp `cashflow-voucher-garage.types.ts`
 * và `create-cashflow-voucher-garage.dto.ts` ở erp-api). Thanh toán của phiếu dịch vụ đi qua đây.
 */

export type CaseVoucherType = "RECEIPT" | "PAYMENT";
export type CaseVoucherStatus =
  | "EXPECTED"
  | "PENDING"
  | "APPROVED"
  | "PAID"
  | "CANCELLED";
export type CaseVoucherPayerType = "KH" | "BH";

/** Một dòng phiếu thu chi trả về từ API; tiền là number. */
export interface CaseVoucherRow {
  id: string;
  branchExternalId: string | null;
  voucherCode: string;
  voucherType: CaseVoucherType;
  status: CaseVoucherStatus | string;
  transDate: string;
  amount: number;
  caseId: string | null;
  licensePlate: string | null;
  paymentMethod: string | null;
  paymentContent: string | null;
  partnerName: string | null;
  payerType: string;
  note: string | null;
  source: string;
  createdBy: string | null;
  isAutoExpected: boolean;
  createdAt: string;
  /** Mã cảnh báo nghi nhập sai (`SUSPECT_VOUCHER_*`); API cũ chưa trả thì không có. */
  warnings?: string[];
  /** Phần của phiếu dịch vụ đang lọc theo `caseId`; API cũ chưa trả thì không có. */
  caseShare?: {
    amount: number;
    otherAmount: number;
    otherNote: string | null;
  } | null;
}

export interface CaseVoucherListResponse {
  items: CaseVoucherRow[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/** Tạo phiếu; `voucherCode` bỏ trống để backend tự sinh mã. */
export interface CreateCaseVoucherPayload {
  voucherType: CaseVoucherType;
  amount: number;
  /** `YYYY-MM-DD` */
  transDate: string;
  voucherCode?: string;
  status?: CaseVoucherStatus;
  caseId?: string;
  licensePlate?: string;
  paymentMethod?: string;
  paymentContent?: string;
  partnerName?: string;
  payerType?: CaseVoucherPayerType;
  note?: string;
}
