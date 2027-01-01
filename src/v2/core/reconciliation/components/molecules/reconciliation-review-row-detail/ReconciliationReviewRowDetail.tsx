import * as React from "react";
import {
  DrawerSection,
  V2DrawerRowList,
  V2Text,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import type {
  ReconciliationReviewCells,
  ReconciliationReviewRow,
} from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { ReconciliationReviewMessages } from "../reconciliation-review-messages";
import { ReconciliationReviewStatusBadge } from "../reconciliation-review-status-badge";
import type {
  ReconciliationReviewCellFormat,
  ReconciliationReviewRowDetailProps,
} from "./ReconciliationReviewRowDetail.type";

function toRows(
  cells: ReconciliationReviewCells,
  row: ReconciliationReviewRow,
  format: ReconciliationReviewCellFormat,
  empty: string,
): DrawerRowConfig[] {
  const hidden = new Set(format.hiddenCells ?? []);
  return Object.entries(cells)
    .filter(([key]) => !hidden.has(key))
    .map(([key, value]) => ({
      key,
      label: format.cellLabel?.(key, row) ?? key,
      value:
        format.formatCell?.(key, value, row) ??
        (value === null || value === "" ? empty : String(value)),
      multiline: 2 as const,
    }));
}

/** Cột phải của drawer xem trước: ô theo file, ô trên hệ thống và thông báo của dòng đang chọn. */
export const ReconciliationReviewRowDetail: React.FC<
  ReconciliationReviewRowDetailProps
> = ({ row, relink, ...format }) => {
  const text = useReconciliationText();
  const empty = text("change.empty");
  if (!row) {
    return (
      <V2Text variant="body-sm" color="muted" className="p-4">
        {text("review.detail.empty")}
      </V2Text>
    );
  }
  const label =
    row.rowNumber === null
      ? text("review.detail.removedRow")
      : text("review.detail.rowLabel", { row: row.rowNumber });
  return (
    <div
      data-testid="reconciliation-review-row-detail"
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center gap-2">
        <ReconciliationReviewStatusBadge status={row.status} relink={relink} />
        <V2Text weight="medium">{label}</V2Text>
        <V2Text variant="caption" color="muted">
          {format.sheetLabel?.(row.sheet) ?? row.sheet}
        </V2Text>
      </div>
      <DrawerSection title={text("review.detail.messages")}>
        {row.messages.length ? (
          <ReconciliationReviewMessages messages={row.messages} />
        ) : (
          <V2Text variant="body-sm" color="muted">
            {text("review.detail.noMessages")}
          </V2Text>
        )}
      </DrawerSection>
      <DrawerSection title={text("review.detail.file")}>
        <V2DrawerRowList rows={toRows(row.cells, row, format, empty)} />
      </DrawerSection>
      {row.current && (
        <DrawerSection title={text("review.detail.current")}>
          <V2DrawerRowList rows={toRows(row.current, row, format, empty)} />
        </DrawerSection>
      )}
    </div>
  );
};
