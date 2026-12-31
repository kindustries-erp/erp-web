import type { ReconciliationExportInput } from "../../../domain/types/reconciliation.types";

export interface ReconciliationAccountOption {
  value: string;
  label: string;
}

export interface ReconciliationFileStepProps {
  /** Bỏ trống hoặc rỗng: không có ô chọn tài khoản (vd. đối chiếu theo kỳ của PDV). */
  accounts?: ReconciliationAccountOption[];
  /** Ẩn khoảng ngày (phạm vi đã cố định, vd. một PDV); nút tải luôn bấm được. */
  hideRange?: boolean;
  defaultAccountId?: string | null;
  /** Khoảng ngày mặc định, `yyyy-MM-dd`; trọn một tháng thì mở ở Theo tháng, còn lại mở ở Tùy chỉnh. */
  defaultFrom: string;
  defaultTo: string;
  /** Có: thêm lựa chọn làm trên trang web, dùng chung khoảng ngày với file. */
  onOpenWeb?: (range: { dateFrom: string; dateTo: string }) => void;
  /** Có quyền sửa mới được upload. */
  canUpload: boolean;
  exporting: boolean;
  uploading: boolean;
  onExport: (input: ReconciliationExportInput) => void;
  onUpload: (file: File) => void;
  onReject: () => void;
}
