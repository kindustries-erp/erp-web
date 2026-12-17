import type { ReconciliationDiff } from "../../../domain/types/reconciliation.types";

export interface ReconciliationPreviewProps {
  preview: ReconciliationDiff;
  applying: boolean;
  selected: string[];
  onSelectionChange: (ids: string[]) => void;
  /** Hộp xác nhận; nút "Áp dụng" của người gọi mở nó. */
  confirming: boolean;
  onConfirmingChange: (open: boolean) => void;
  /** Trả `true` khi áp xong để đóng hộp xác nhận. */
  onApply: (changeIds: string[]) => Promise<boolean>;
}
