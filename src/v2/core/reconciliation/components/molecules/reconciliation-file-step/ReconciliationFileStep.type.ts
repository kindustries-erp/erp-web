import type { ReconciliationExportInput } from "../../../domain/types/reconciliation.types";

export interface ReconciliationAccountOption {
  value: string;
  label: string;
}

export interface ReconciliationFileStepProps {
  accounts: ReconciliationAccountOption[];
  defaultAccountId?: string | null;
  /** Khoảng ngày mặc định, `yyyy-MM-dd`. */
  defaultFrom: string;
  defaultTo: string;
  /** Có quyền sửa mới được upload. */
  canUpload: boolean;
  exporting: boolean;
  uploading: boolean;
  onExport: (input: ReconciliationExportInput) => void;
  onUpload: (file: File) => void;
  onReject: () => void;
}
