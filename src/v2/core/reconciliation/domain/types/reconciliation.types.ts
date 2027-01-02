import type { ReconciliationComparison } from "./reconciliationCompare.types";
import type { ReconciliationReview } from "./reconciliationReview.types";

export type ReconciliationChangeKind =
  | "LINK_ADD"
  | "LINK_CHANGE"
  | "LINK_REMOVE"
  | "FIELD"
  /** Tạo thực thể mới theo dòng file (vd. phiếu thu chi). */
  | "CREATE"
  /** Thực thể có sẵn nhưng file ghi khác: chỉ để xem. */
  | "MISMATCH"
  /** Thực thể có sẵn nhưng file đã xóa dòng: chỉ để xem. */
  | "MISSING";

export interface ReconciliationChange {
  id: string;
  kind: ReconciliationChangeKind;
  entityCode: string;
  linkCode: string | null;
  field: string | null;
  before: string | null;
  after: string | null;
  current: string | null;
  beforeLabel: string | null;
  afterLabel: string | null;
  currentLabel: string | null;
  /** Hệ thống đã đổi đúng ô này sau khi tải file. */
  conflict: boolean;
  /** `false`: chỉ để xem, không chọn để áp được. Mặc định chọn được. */
  selectable?: boolean;
  /** Áp được nhưng có cảnh báo: mặc định không chọn, kế toán tự quyết. */
  warning?: string | null;
  /** Lô đã ghi: thay đổi này có được chọn để ghi không. */
  applied?: boolean;
}

export interface ReconciliationRowError {
  rowNumber: number;
  message: string;
}

export interface ReconciliationDiff {
  batchId: string;
  changes: ReconciliationChange[];
  errors: ReconciliationRowError[];
  /** Toàn bộ dòng file cho drawer xem trước (module nào có thì truyền). */
  review?: ReconciliationReview;
  /** Tên file đã tải lên, hiện ở phụ đề drawer xem trước. */
  fileName?: string;
}

export type ReconciliationBatchKind = "EXPORT" | "UPLOAD" | "REVERT";
export type ReconciliationBatchStatus =
  | "EXPORTED"
  | "PREVIEWED"
  | "APPLIED"
  | "REVERTED"
  /** Lô upload chưa áp đã bị bỏ (tay hoặc khi có lô khác cùng file được upload/áp). */
  | "DISCARDED";

export interface ReconciliationBatch {
  id: string;
  kind: ReconciliationBatchKind;
  status: ReconciliationBatchStatus;
  dateFrom: string | null;
  dateTo: string | null;
  fileName: string | null;
  changeCount: number;
  /** Số thay đổi đã áp (module nào có thì trả). */
  appliedCount?: number;
  /** Tải được file kết quả sau khi áp. */
  hasResultFile?: boolean;
  /** Làm trên trang web hay bằng file; module chỉ có một cách thì không trả. */
  channel?: "FILE" | "WEB";
  actorName: string | null;
  createdAt: string;
  /** Lúc ghi vào hệ thống; lô chưa ghi thì null. */
  appliedAt?: string | null;
}

/** Một lô kèm danh sách thay đổi, để xem lại. */
export interface ReconciliationBatchDetail extends ReconciliationBatch {
  changes: ReconciliationChange[];
}

export interface ReconciliationHistoryPage {
  items: ReconciliationBatch[];
  pagination: { page: number; totalPages: number; total: number };
}

export interface ReconciliationRevertResult {
  revertable: ReconciliationChange[];
  skipped: ReconciliationChange[];
}

/** Phần lịch sử của cổng dữ liệu: xem các lần ghi, tải lại file cũ, bỏ lô, hoàn tác. */
export interface ReconciliationHistoryPort {
  /** Gốc cache react-query của lịch sử. */
  queryKey: readonly unknown[];
  /**
   * Phạm vi chữ riêng của module (vd. `v2.reconciliationGarage`): key nào có ở đó thì
   * thay chữ chung `v2.reconciliation.*`.
   */
  textScope?: string;
  history: (page: number) => Promise<ReconciliationHistoryPage>;
  /** Danh sách thay đổi của một lô; không có thì ẩn thao tác Xem. */
  detail?: (batchId: string) => Promise<ReconciliationBatchDetail>;
  /** So hai lần ghi; `fromId` null là lần liền trước. Không có thì ẩn thao tác so sánh. */
  compare?: (
    toId: string,
    fromId: string | null,
  ) => Promise<ReconciliationComparison>;
  downloadFile: (batch: ReconciliationBatch) => Promise<void>;
  /** Tải file kết quả (file upload kèm cột kết quả từng dòng); không có thì ẩn thao tác. */
  downloadResult?: (batch: ReconciliationBatch) => Promise<void>;
  /** Bỏ lô upload chưa áp; không có thì ẩn thao tác. */
  discard?: (batchId: string) => Promise<unknown>;
  revert: (
    batchId: string,
    dryRun: boolean,
  ) => Promise<ReconciliationRevertResult>;
  /** Số liệu nghiệp vụ đã đổi (sau áp/hoàn tác): module làm mới danh sách. */
  onDataChanged: () => void;
}

/** Cổng dữ liệu do module cung cấp; core không biết URL hay nghiệp vụ cụ thể. */
export interface ReconciliationPort extends ReconciliationHistoryPort {
  apply: (batchId: string, changeIds: string[]) => Promise<{ applied: number }>;
}
