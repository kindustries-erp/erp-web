import type {
  ReconciliationBatch,
  ReconciliationHistoryPage,
  ReconciliationRevertResult,
} from "../../../domain/types/reconciliation.types";

export interface ReconciliationHistoryProps {
  data: ReconciliationHistoryPage | undefined;
  loading: boolean;
  canRevert: boolean;
  onPageChange: (page: number) => void;
  onDownload: (batch: ReconciliationBatch) => void;
  /** Xem trước hoàn tác; `null` khi lỗi. */
  onPreviewRevert: (
    batch: ReconciliationBatch,
  ) => Promise<ReconciliationRevertResult | null>;
  /** Xem danh sách thay đổi; không truyền thì ẩn thao tác. */
  onView?: (batch: ReconciliationBatch) => void;
  /** So sánh: `from` null là lần liền trước; không truyền thì ẩn. */
  onCompare?: (
    to: ReconciliationBatch,
    from: ReconciliationBatch | null,
  ) => void;
  onRevert: (batch: ReconciliationBatch) => Promise<boolean>;
  reverting: boolean;
  /** Tải file kết quả; không truyền thì ẩn thao tác. */
  onDownloadResult?: (batch: ReconciliationBatch) => void;
  /** Bỏ lô chờ; không truyền thì ẩn thao tác. */
  onDiscard?: (batch: ReconciliationBatch) => Promise<boolean>;
  discarding?: boolean;
}
