import type { ReconciliationReviewMessage } from "../../../domain/types/reconciliationReview.types";

export interface ReconciliationReviewMessagesProps {
  messages: ReconciliationReviewMessage[];
  /** Một dòng cho ô bảng: thông báo đầu, icon gợi ý và số thông báo còn lại. */
  compact?: boolean;
}
