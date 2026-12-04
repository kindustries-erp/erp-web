export enum GarageCashflowDrawerMode {
  VIEW = "view",
  EDIT = "edit",
  CREATE = "create",
}

export enum GarageCashflowDrawerTab {
  DETAIL = "detail",
  ALLOCATIONS = "allocations",
}

/** Drawer mở theo chế độ; `recordId` khi xem/sửa phiếu có sẵn. */
export interface GarageCashflowDrawerState {
  mode: GarageCashflowDrawerMode;
  recordId?: string;
}

export interface GarageCashflowDrawerProps {
  state: GarageCashflowDrawerState | null;
  onClose: () => void;
  onModeChange: (state: GarageCashflowDrawerState) => void;
  canUpdate: boolean;
}
