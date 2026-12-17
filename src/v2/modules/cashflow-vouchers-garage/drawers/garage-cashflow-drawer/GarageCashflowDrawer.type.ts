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

/** Phiếu DV chọn sẵn khi mở phiếu mới (số tiền điền sẵn, không đi theo số tiền phiếu sau đó). */
export interface GarageCashflowSplitPreset {
  option: GarageCashflowCaseOption;
  amount: number | null;
}

/**
 * Điền sẵn khi mở phiếu mới từ màn khác: biển số để gợi ý phiếu DV, `amount` là số tiền điền sẵn.
 * `case` là một phiếu DV chọn sẵn (công nợ); `cases` là nhiều phiếu DV chọn sẵn, mỗi phiếu một dòng
 * cấn trừ kèm số tiền riêng (chọn nhiều ở bảng phiếu dịch vụ). Có `cases` thì bỏ qua `case`.
 */
export interface GarageCashflowDrawerPreset {
  licensePlate?: string;
  case?: GarageCashflowCaseOption;
  cases?: GarageCashflowSplitPreset[];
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
