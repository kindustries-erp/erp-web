/**
 * Trạng thái một dòng file trong drawer xem trước.
 * CREATE/LINK chọn được; WARNING chọn được nhưng mặc định không chọn; còn lại chỉ xem.
 */
export type ReconciliationReviewStatus =
  | "ERROR"
  | "WARNING"
  | "CREATE"
  | "LINK"
  | "MISMATCH"
  | "MISSING"
  | "UNCHANGED";

export type ReconciliationReviewLevel = "ERROR" | "WARNING" | "INFO";

export interface ReconciliationReviewMessage {
  level: ReconciliationReviewLevel;
  text: string;
  hint: string | null;
}

export type ReconciliationReviewCells = Record<string, string | number | null>;

/** Việc của dòng đụng tới chứng từ đã gắn; `LINK_MIXED`: một dòng vừa gắn vừa đổi hoặc gỡ. */
export type ReconciliationRelinkKind =
  | "LINK_CHANGE"
  | "LINK_REMOVE"
  | "LINK_MIXED";

export interface ReconciliationReviewRow {
  id: string;
  /** Mã sheet do module đặt; module tự đổi sang nhãn. */
  sheet: string;
  /** null: dòng bị xóa khỏi file. */
  rowNumber: number | null;
  status: ReconciliationReviewStatus;
  /** Chọn dòng = chọn các thay đổi này (chỉ phần chọn được). */
  changeIds: string[];
  cells: ReconciliationReviewCells;
  /** Giá trị đang có trên hệ thống; null khi là bản ghi mới. */
  current: ReconciliationReviewCells | null;
  messages: ReconciliationReviewMessage[];
}

export interface ReconciliationReviewGroupCounts {
  error: number;
  warning: number;
  change: number;
}

export interface ReconciliationReviewGroup {
  key: string;
  /** Mã nhóm; rỗng khi dòng không xác định được nhóm. */
  code: string;
  title: string;
  subtitle: string;
  amount: number | null;
  /** Nhóm gom dòng không xác định được thực thể cha. */
  unresolved: boolean;
  counts: ReconciliationReviewGroupCounts;
  rows: ReconciliationReviewRow[];
}

export interface ReconciliationReviewCounts {
  groups: number;
  rows: number;
  error: number;
  warning: number;
  create: number;
  link: number;
  mismatch: number;
  missing: number;
  unchanged: number;
}

export interface ReconciliationReview {
  groups: ReconciliationReviewGroup[];
  counts: ReconciliationReviewCounts;
}

/** Tab lọc nhanh của drawer xem trước. */
export type ReconciliationReviewTab =
  | "all"
  | "error"
  | "warning"
  | "change"
  | "unchanged";
