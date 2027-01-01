import * as React from "react";
import { ReconciliationReviewDrawer } from "@/v2/core/reconciliation";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildGarageReconReviewView } from "../../domain/garageReconReview.columns";
import {
  GARAGE_RECON_WEB_SCOPE,
  type useGarageReconReview,
} from "../../hooks/useGarageReconReview";

export interface GarageReconReviewProps {
  review: ReturnType<typeof useGarageReconReview>;
  canUpdate: boolean;
}

/** Bảng xem trước khi ghi; chỉ hiện sau khi bấm Kiểm tra. */
export const GarageReconReview: React.FC<GarageReconReviewProps> = ({
  review,
  canUpdate,
}) => {
  const { t } = useV2Translation();
  const view = React.useMemo(
    () => buildGarageReconReviewView(t, GARAGE_RECON_WEB_SCOPE),
    [t],
  );
  const { preview } = review;
  if (!preview?.review) return null;
  return (
    <ReconciliationReviewDrawer
      key={preview.batchId}
      open
      onClose={review.close}
      review={preview.review}
      changes={preview.changes}
      view={view}
      selected={review.selected}
      onSelectionChange={review.setSelected}
      canApply={canUpdate && preview.changes.length > 0}
      applying={review.applying}
      confirming={review.confirming}
      onConfirmingChange={review.setConfirming}
      onApply={review.apply}
    />
  );
};
GarageReconReview.displayName = "GarageReconReview";
