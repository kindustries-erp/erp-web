import type { GarageCaseDetail } from "../../cases";

export interface GarageCaseCompareSlot {
  caseId: string;
  record?: GarageCaseDetail;
  loading?: boolean;
  error?: string | null;
}

export interface GarageCaseCompareViewProps {
  /** Danh sách tối đa 3 phiếu cần đối chiếu; nếu chỉ có 2 phiếu, cột 3 tự hiện trạng thái trống. */
  slots: GarageCaseCompareSlot[];
  onOpenDetail?: (caseId: string) => void;
  /** Chế độ thu gọn cho Mini View Popover: cột hẹp hơn, không che chữ khi cuộn ngang. */
  compact?: boolean;
}
