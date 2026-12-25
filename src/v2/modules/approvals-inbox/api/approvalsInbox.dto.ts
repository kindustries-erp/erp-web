import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";

/** Loại chứng từ trong hộp duyệt; khớp enum `ApprovalInboxDocType` của erp-api. */
export const APPROVAL_DOC_TYPES = [
  "GARAGE_PROCUREMENT_REQUEST",
  "GARAGE_PROCUREMENT_ORDER",
  "JOURNAL_ENTRY",
  "GARAGE_CASHFLOW_VOUCHER",
] as const;

export type ApprovalDocType = (typeof APPROVAL_DOC_TYPES)[number];

export const isApprovalDocType = (value: string): value is ApprovalDocType =>
  (APPROVAL_DOC_TYPES as readonly string[]).includes(value);

/** Một chứng từ đang chờ người đăng nhập duyệt. `docType` để `string` vì API có thể thêm loại mới. */
export interface ApprovalInboxRow {
  docType: string;
  id: string;
  docNo: string | null;
  summary: string | null;
  amount: number | null;
  requesterId: string | null;
  requesterName: string | null;
  branchId: string | null;
  branchName: string | null;
  submittedAt: string | null;
  approverId: string | null;
}

export interface ApprovalInboxExtra {
  /** Loại còn nhiều dòng hơn mức API lấy về. */
  truncatedTypes: string[];
  sourceLimit: number;
}

export interface ApprovalInboxListResponse extends V2PaginatedResponse<ApprovalInboxRow> {
  extraData?: ApprovalInboxExtra;
}

export interface ApprovalInboxCount {
  total: number;
  byType: Record<string, number>;
  /** Loại người đăng nhập có quyền duyệt; rỗng thì ẩn hộp duyệt. */
  types: string[];
}

export interface ApprovalInboxListParams {
  page: number;
  pageSize: number;
  docType?: string;
  branchId?: string;
}
