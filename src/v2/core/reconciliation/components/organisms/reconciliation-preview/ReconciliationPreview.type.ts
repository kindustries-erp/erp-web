import type { ReconciliationDiff } from "../../../domain/types/reconciliation.types";

export interface ReconciliationPreviewProps {
  preview: ReconciliationDiff;
  applying: boolean;
  /** Trả `true` khi áp xong để đóng hộp xác nhận. */
  onApply: (changeIds: string[]) => Promise<boolean>;
}
