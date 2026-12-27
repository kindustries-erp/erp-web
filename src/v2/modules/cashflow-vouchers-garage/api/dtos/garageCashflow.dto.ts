/**
 * Hợp đồng `api/v2/cashflow-vouchers-garage` (khớp `cashflow-voucher-garage.types.ts`,
 * `create-cashflow-voucher-garage.dto.ts` của erp-api). Tiền là number.
 */
import type {
  CashflowVoucherQrFields,
  CashflowVoucherRecord,
} from "@/v2/core/cashflow-vouchers";
import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

export type GarageCashflowType = "RECEIPT" | "PAYMENT";
export type GarageCashflowStatus =
  | "EXPECTED"
  | "PENDING"
  | "APPROVED"
  | "PAID"
  | "CANCELLED";

/** Dòng phiếu = bản ghi lõi + trường riêng của garage. */
export interface GarageCashflowRow extends CashflowVoucherRecord {
  /** Dòng sao kê, sổ quỹ V2 đang gắn với phiếu. */
  cashflowManagementId?: string | null;
  branchExternalId: string | null;
  status: GarageCashflowStatus | string;
  isAutoExpected: boolean;
  warnings: string[];
  /** Chỉ có ở `GET :id`: phiếu DV phiếu cấn trừ, mỗi phiếu DV một số tiền (rỗng = phiếu cũ, cấn trọn vào `caseId`). */
  caseSplits?: GarageCashflowCaseSplit[];
}

/** Một phiếu DV phiếu cấn trừ (`CashflowVoucherCaseSplitRow` của erp-api). */
export interface GarageCashflowCaseSplit {
  id: string;
  caseId: string;
  caseCode: string | null;
  licensePlate: string | null;
  amount: number;
  /** Doanh thu phiếu DV (tổng tiền có thuế). */
  revenue: number | null;
  receivableBalance: number | null;
  payableBalance: number | null;
}

/** Dòng chia gửi lên khi tạo/sửa; tổng ≤ số tiền phiếu, tối đa 20 dòng, không trùng phiếu DV. */
export interface GarageCashflowCaseSplitInput {
  caseId: string;
  amount: number;
}

export interface GarageCashflowListResultDto {
  items: GarageCashflowRow[];
  pagination: V2PaginationMeta;
  summaries?: Record<string, V2SummaryMetric | null>;
}

/** `GET dashboard`: phiếu đã hủy không tính. */
export interface GarageCashflowDashboard {
  receiptPaid: number;
  paymentPaid: number;
  netPaid: number;
  receiptExpected: number;
  paymentExpected: number;
  voucherCount: number;
}

/** `GET :id/allocations`: dòng có `reversedAt` là đã đảo (không còn trừ nợ). */
export interface GarageCashflowAllocation {
  id: string;
  debtId: string;
  caseId: string | null;
  caseCode: string | null;
  licensePlate: string | null;
  direction: "RECEIVABLE" | "PAYABLE";
  partyType: string;
  partyCode: string;
  partyName: string | null;
  payerType: string;
  amount: number;
  transDate: string | null;
  reversedAt: string | null;
  reversalOfId: string | null;
  origin: string;
  createdAt: string;
}

export interface GarageCashflowDuplicateItem {
  id: string;
  voucherCode: string;
  voucherType: string;
  amount: number;
  transDate: string;
  licensePlate: string | null;
  caseCode: string | null;
  partnerName: string | null;
}

export interface GarageCashflowDuplicateResult {
  nearbyDate: { items: GarageCashflowDuplicateItem[]; total: number };
  sameCase: { items: GarageCashflowDuplicateItem[]; total: number };
  samePlate: { items: GarageCashflowDuplicateItem[]; total: number };
}

export interface GarageCashflowDuplicateQuery {
  amount: number;
  transDate?: string;
  licensePlate?: string;
  caseId?: string;
  excludeId?: string;
}

/** Body tạo phiếu; mã bỏ trống thì API tự sinh. `qr*`: thông tin chuyển khoản (gửi null để xóa). */
export interface GarageCashflowCreatePayload extends CashflowVoucherQrFields {
  voucherType: GarageCashflowType;
  amount: number;
  transDate: string;
  voucherCode?: string;
  status?: GarageCashflowStatus;
  caseId?: string;
  /** Có thì `caseId` của phiếu = phiếu DV đầu; sửa phiếu gửi `[]` để bỏ chia. */
  caseSplits?: GarageCashflowCaseSplitInput[];
  licensePlate?: string;
  paymentMethod?: string;
  paymentContent?: string;
  partnerName?: string;
  payerType?: "KH" | "BH";
  note?: string;
}

/** Body sửa: không đổi loại, mã, trạng thái (trạng thái qua lệnh riêng). */
export type GarageCashflowUpdatePayload = Partial<
  Omit<GarageCashflowCreatePayload, "voucherType" | "voucherCode" | "status">
>;

/** Bộ lọc ngoài bảng (tab, kỳ). */
export interface GarageCashflowListFilter {
  voucherType?: GarageCashflowType;
  status?: GarageCashflowStatus;
  overdueBucket?: string;
  dateFrom?: string;
  dateTo?: string;
}
