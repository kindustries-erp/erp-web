import type { ReconciliationReviewCounts } from "../../../domain/types/reconciliationReview.types";

export interface ReconciliationReviewSummaryProps {
  counts: ReconciliationReviewCounts;
  className?: string;
}
