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
  onRevert: (batch: ReconciliationBatch) => Promise<boolean>;
  reverting: boolean;
}
