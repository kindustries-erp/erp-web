export enum GarageCashflowDrawerMode {
  VIEW = "view",
  EDIT = "edit",
  CREATE = "create",
}

export enum GarageCashflowDrawerTab {
  DETAIL = "detail",
  /** Chuyển khoản & QR: có ở cả xem lẫn tạo/sửa. */
  TRANSFER = "transfer",
  ALLOCATIONS = "allocations",
}

/**
 * Drawer mở theo chế độ; `recordId` khi xem/sửa phiếu có sẵn, `voucherType` là loại phiếu khi tạo mới,
 * `expected` mở sẵn phiếu dự thu/dự chi.
 */
export interface GarageCashflowDrawerState {
  mode: GarageCashflowDrawerMode;
  recordId?: string;
  voucherType?: "RECEIPT" | "PAYMENT";
  expected?: boolean;
}

export interface GarageCashflowDrawerProps {
  state: GarageCashflowDrawerState | null;
  onClose: () => void;
  onModeChange: (state: GarageCashflowDrawerState) => void;
  canUpdate: boolean;
}
