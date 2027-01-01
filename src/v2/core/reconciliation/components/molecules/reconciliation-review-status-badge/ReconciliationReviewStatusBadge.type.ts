import type {
  ReconciliationRelinkKind,
  ReconciliationReviewStatus,
} from "../../../domain/types/reconciliationReview.types";

export interface ReconciliationReviewStatusBadgeProps {
  status: ReconciliationReviewStatus;
  /** Có thì trạng thái "Gắn chứng từ" ghi đúng là đổi hoặc gỡ. */
  relink?: ReconciliationRelinkKind;
}
