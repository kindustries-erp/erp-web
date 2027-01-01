import type * as React from "react";
import type {
  ReconciliationRelinkKind,
  ReconciliationReviewRow,
} from "../../../domain/types/reconciliationReview.types";

/** Cách module hiển thị ô của dòng file: nhãn cột, giá trị, nhãn sheet. */
export interface ReconciliationReviewCellFormat {
  cellLabel?: (key: string, row: ReconciliationReviewRow) => string;
  formatCell?: (
    key: string,
    value: string | number | null,
    row: ReconciliationReviewRow,
  ) => React.ReactNode;
  sheetLabel?: (sheet: string) => string;
  /** Ô không hiện ở cột chi tiết (vd. khóa dòng). */
  hiddenCells?: string[];
}

export interface ReconciliationReviewRowDetailProps extends ReconciliationReviewCellFormat {
  row: ReconciliationReviewRow | null;
  relink?: ReconciliationRelinkKind;
}
