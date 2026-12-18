import type * as React from "react";
import { Eye } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components";
import type { ReconciliationReview } from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { ReconciliationReviewSummary } from "../../molecules/reconciliation-review-summary";

interface Props {
  review: ReconciliationReview;
  onOpen: () => void;
}

/** Thẻ tóm tắt sau khi đọc file, kèm nút mở lại drawer xem trước để áp dụng. */
export const ReconciliationReviewEntry: React.FC<Props> = ({
  review,
  onOpen,
}) => {
  const text = useReconciliationText();
  return (
    <section
      data-testid="reconciliation-review-entry"
      className="flex flex-col gap-2 rounded-xl border border-border p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <V2Text weight="medium">{text("review.summaryTitle")}</V2Text>
        <V2Button size="sm" onClick={onOpen}>
          <Eye className="h-4 w-4" />
          {text("review.reopen")}
        </V2Button>
      </div>
      <ReconciliationReviewSummary counts={review.counts} />
    </section>
  );
};
