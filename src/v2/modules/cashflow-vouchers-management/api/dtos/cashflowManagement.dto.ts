import type { SuggestedAccounting } from "@/v2/core/posting-rules";
import type { DocumentRef } from "@/v2/shared/api/flowResult";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

export type CashflowSourceType = "BANK" | "CASH";

/** Nguồn hóa đơn của dòng tiền: link tra cứu V2 hoặc cấn trừ V1 (chỉ đọc). */
export type CashflowInvoiceKind = "LINK" | "NET_OFF";

export interface CashflowRowInvoice {
  invoiceId: string;
  kind: CashflowInvoiceKind;
  invoiceNo: string | null;
  serialNo: string | null;
}

export type CashflowNetoffStatus = "NONE" | "PARTIAL" | "FULL";

/** Một dòng sao kê / sổ quỹ. `transDate` là YYYY-MM-DD (giờ VN). */
export interface CashflowManagementRow {
  id: string;
  voucherCode: string;
  voucherType: "RECEIPT" | "PAYMENT";
  status: string;
  sourceType: CashflowSourceType;
  transDate: string;
  transactedAt: string;
  amount: number;
  signedAmount: number;
  creditAmount: number;
  debitAmount: number;
  balance: number | null;
  description: string | null;
  referenceNumber: string | null;
  seqNo: string | null;
  stt: number | null;
  bankAccountId: string | null;
  cashBookId: string | null;
  accountName: string | null;
  bankCode: string | null;
  accountNumber: string | null;
  branchId: string | null;
  branchIds: string[];
  partnerId: string | null;
  partnerName: string | null;
  /** Tên trong danh mục đối tác; `partnerName` chỉ là tên đối ứng chép từ sao kê. */
  partnerMasterName?: string | null;
  correspondentName: string | null;
  correspondentAccount: string | null;
  correspondentBank: string | null;
  categoryId: string | null;
  cashflowClassification: string | null;
  cashflowPurpose: string | null;
  /** Có hóa đơn hay không; null là chưa xác định */
  hasInvoice?: boolean | null;
  /** HAS / NONE / PENDING; null là chưa khai (thay dần `hasInvoice`). */
  invoiceStatus?: "HAS" | "NONE" | "PENDING" | null;
  suggestedAccounting?: SuggestedAccounting | null;
  paymentMethod: string | null;
  note: string | null;
  source: string;
  importBatchId: string | null;
  createdAt: string;
  /** Chỉ có ở list. */
  invoices?: CashflowRowInvoice[];
  /** Số còn chưa cấn vào hóa đơn; chỉ có ở list. */
  unnettedAmount?: number;
  netoffStatus?: CashflowNetoffStatus;
}

export interface CashflowLinkedInvoice extends CashflowRowInvoice {
  invoiceDate: string | null;
  direction: string | null;
  partnerName: string | null;
  totalAmount: number;
  netOffAmount: number | null;
  linkId: string | null;
  note: string | null;
}

export interface CashflowLinkedGarageVoucher {
  id: string;
  voucherCode: string;
  voucherType: "RECEIPT" | "PAYMENT";
  status: string;
  transDate: string;
  amount: number;
  licensePlate: string | null;
  partnerName: string | null;
}

export interface CashflowManagementDetail extends CashflowManagementRow {
  linkedInvoices: CashflowLinkedInvoice[];
  linkedGarageVouchers: CashflowLinkedGarageVoucher[];
}

export type CashflowManagementListResultDto =
  V2PaginatedResponse<CashflowManagementRow> & {
    summaries?: Record<string, V2SummaryMetric | null>;
  };

export interface CashflowManagementListFilter {
  sourceType: CashflowSourceType;
  bankAccountId?: string | null;
  cashBookId?: string | null;
}

/** Chỉ nhãn quản trị được sửa; số tiền, ngày, diễn giải bị API khóa. */
export interface CashflowManagementUpdatePayload {
  note?: string | null;
  partnerId?: string | null;
  branchIds?: string[];
  cashflowClassification?: string | null;
  cashflowPurpose?: string | null;
  hasInvoice?: boolean | null;
  invoiceStatus?: "HAS" | "NONE" | "PENDING" | null;
}

export interface CashflowBankAccount {
  id: string;
  bankCode: string;
  accountNumber: string;
  accountName: string;
  branchId?: string | null;
  /** Lần import gần nhất chưa hoàn tác; `null` là chưa import. */
  lastUploadDate?: string | null;
  /** Giao dịch mới nhất đã import. */
  lastStatementDate?: string | null;
}

export interface CashflowCashBook {
  id: string;
  name: string;
  branchId?: string | null;
  lastUploadDate?: string | null;
  lastStatementDate?: string | null;
}

export interface CashflowInvoiceSuggestion {
  invoiceId: string;
  code: string;
  invoiceNo: string | null;
  issueDate: string | null;
  amount: number;
  partnerId: string | null;
  partnerName: string | null;
  invoiceDirection: "IN" | "OUT";
  score: number;
  grade: string;
  reasons: string[];
  amountDiff: number;
  dayGap: number | null;
}

/** Một cặp dòng tiền (`source`) và hóa đơn (`target`). */
export interface CashflowLinkedPair {
  source: DocumentRef;
  target: DocumentRef;
}

export interface CashflowLinkResult {
  linked: CashflowLinkedPair[];
  /** Cặp đã liên kết từ trước nên server bỏ qua. */
  skipped: CashflowLinkedPair[];
}

/** Nhập tay một giao dịch. BANK cần `bankAccountId`, CASH cần `cashBookId`; chỉ một chiều. */
export interface CashflowManualCreatePayload {
  sourceType: CashflowSourceType;
  bankAccountId?: string;
  cashBookId?: string;
  /** ISO 8601 */
  transactedAt: string;
  direction: "IN" | "OUT";
  amount: number;
  description?: string;
  referenceNumber?: string;
  correspondentName?: string;
  correspondentAccount?: string;
  correspondentBank?: string;
  note?: string;
  partnerId?: string;
  branchIds?: string[];
  categoryId?: string;
  /** Server tự suy từ `cashflowPurpose`; vẫn gửi cho API cũ. */
  cashflowClassification?: string;
  cashflowPurpose?: string;
  hasInvoice?: boolean;
  invoiceStatus?: "HAS" | "NONE" | "PENDING";
}

export interface CashflowImportInput {
  files: File[];
  sourceType: CashflowSourceType;
  bankAccountId?: string;
  cashBookId?: string;
  branchId?: string;
  /** Khóa các dòng (từ kết quả kiểm tra) không ghi. */
  skipKeys?: string[];
}

export interface CashflowImportResult {
  success: boolean;
  count: number;
  updatedCount: number;
  skippedCount: number;
  importBatchId: string | null;
  /** `false`: đã ghi dữ liệu nhưng không lưu được file gốc. */
  filesStored?: boolean;
}

export interface CashflowRollbackResult {
  success: boolean;
  rolledBackCount: number;
}
