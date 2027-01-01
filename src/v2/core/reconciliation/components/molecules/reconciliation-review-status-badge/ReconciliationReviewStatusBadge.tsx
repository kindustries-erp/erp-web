import * as React from "react";
import { V2Badge, type V2BadgeVariantType } from "@/v2/shared/components";
import "../../../reconciliation.locale";
import type { ReconciliationReviewStatus } from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationReviewStatusBadgeProps } from "./ReconciliationReviewStatusBadge.type";

export const REVIEW_STATUS_VARIANT: Record<
  ReconciliationReviewStatus,
  V2BadgeVariantType
> = {
  ERROR: "destructive",
  WARNING: "warning",
  CREATE: "success",
  LINK: "success",
  MISMATCH: "secondary",
  MISSING: "secondary",
  UNCHANGED: "outline",
};

/** Badge trạng thái của một dòng file trong drawer xem trước. */
export const ReconciliationReviewStatusBadge: React.FC<
  ReconciliationReviewStatusBadgeProps
> = ({ status, relink }) => {
  const text = useReconciliationText();
  return (
    <V2Badge size="sm" variant={REVIEW_STATUS_VARIANT[status]}>
      {text(`review.statuses.${status === "LINK" && relink ? relink : status}`)}
    </V2Badge>
  );
};
