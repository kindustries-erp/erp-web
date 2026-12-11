import type { GarageCashflowCaseOption } from "../../api";

export enum GarageCashflowDrawerMode {
  VIEW = "view",
  EDIT = "edit",
  CREATE = "create",
}

export enum GarageCashflowDrawerTab {
  /** Chỉ dùng khi xem; tạo/sửa là một form có thanh mục lục, không có tab. */
  DETAIL = "detail",
  ALLOCATIONS = "allocations",
}

/**
 * Điền sẵn khi mở phiếu mới từ màn khác (công nợ): biển số để gợi ý phiếu DV, `case` là phiếu DV
 * đã chọn sẵn (dòng đầu của danh sách cấn trừ), `amount` là số tiền điền sẵn.
 */
export interface GarageCashflowDrawerPreset {
  licensePlate?: string;
  case?: GarageCashflowCaseOption;
  amount?: number | null;
}

/**
 * Drawer mở theo chế độ; `recordId` khi xem/sửa phiếu có sẵn, `voucherType` là loại phiếu khi tạo mới,
 * `expected` mở sẵn phiếu dự thu/dự chi, `preset` điền sẵn khi tạo mới.
 */
export interface GarageCashflowDrawerState {
  mode: GarageCashflowDrawerMode;
  recordId?: string;
  initialTab?: GarageCashflowDrawerTab;
  voucherType?: "RECEIPT" | "PAYMENT";
  expected?: boolean;
  preset?: GarageCashflowDrawerPreset;
}

export interface GarageCashflowDrawerProps {
  state: GarageCashflowDrawerState | null;
  onClose: () => void;
  onModeChange: (state: GarageCashflowDrawerState) => void;
  canUpdate: boolean;
}
