import * as React from "react";
import { V2StatCard } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import "../../../reconciliation.locale";
import type { ReconciliationReviewCounts } from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationReviewSummaryProps } from "./ReconciliationReviewSummary.type";

const ITEMS: (keyof ReconciliationReviewCounts)[] = [
  "groups",
  "create",
  "link",
  "unchanged",
  "warning",
  "error",
];

/** Dải thẻ tổng của file đối chiếu: số nhóm, tạo mới, gắn chứng từ, không đổi, cảnh báo, lỗi. */
export const ReconciliationReviewSummary: React.FC<
  ReconciliationReviewSummaryProps
> = ({ counts, className }) => {
  const text = useReconciliationText();
  return (
    <div
      data-testid="reconciliation-review-summary"
      className={cn("grid grid-cols-3 gap-2 lg:grid-cols-6", className)}
    >
      {ITEMS.map((key) => (
        <V2StatCard
          key={key}
          label={text(`review.summary.${key}`)}
          value={counts[key]}
        />
      ))}
    </div>
  );
};
