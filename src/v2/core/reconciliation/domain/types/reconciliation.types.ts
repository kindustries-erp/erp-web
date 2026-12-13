export type ReconciliationChangeKind =
  | "LINK_ADD"
  | "LINK_CHANGE"
  | "LINK_REMOVE"
  | "FIELD";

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
}

export interface ReconciliationRowError {
  rowNumber: number;
  message: string;
}

export interface ReconciliationDiff {
  batchId: string;
  changes: ReconciliationChange[];
  errors: ReconciliationRowError[];
}

export type ReconciliationBatchKind = "EXPORT" | "UPLOAD" | "REVERT";
export type ReconciliationBatchStatus =
  | "EXPORTED"
  | "PREVIEWED"
  | "APPLIED"
  | "REVERTED";

export interface ReconciliationBatch {
  id: string;
  kind: ReconciliationBatchKind;
  status: ReconciliationBatchStatus;
  dateFrom: string;
  dateTo: string;
  fileName: string | null;
  changeCount: number;
  actorName: string | null;
  createdAt: string;
}

export interface ReconciliationHistoryPage {
  items: ReconciliationBatch[];
  pagination: { page: number; totalPages: number; total: number };
}

export interface ReconciliationRevertResult {
  revertable: ReconciliationChange[];
  skipped: ReconciliationChange[];
}

export interface ReconciliationExportInput {
  accountId: string | null;
  dateFrom: string;
  dateTo: string;
}

/** Cổng dữ liệu do module cung cấp; core không biết URL hay nghiệp vụ cụ thể. */
export interface ReconciliationPort {
  /** Gốc cache react-query của lịch sử. */
  queryKey: readonly unknown[];
  exportFile: (input: ReconciliationExportInput) => Promise<void>;
  preview: (file: File) => Promise<ReconciliationDiff>;
  apply: (batchId: string, changeIds: string[]) => Promise<{ applied: number }>;
  history: (page: number) => Promise<ReconciliationHistoryPage>;
  downloadFile: (batch: ReconciliationBatch) => Promise<void>;
  revert: (
    batchId: string,
    dryRun: boolean,
  ) => Promise<ReconciliationRevertResult>;
  /** Số liệu nghiệp vụ đã đổi (sau áp/hoàn tác): module làm mới danh sách. */
  onDataChanged: () => void;
}
