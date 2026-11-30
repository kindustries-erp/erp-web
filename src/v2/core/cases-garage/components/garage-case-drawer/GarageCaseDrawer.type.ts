import type * as React from "react";
import type { GarageCaseListItem } from "../../cases";

/** Ba tab đầu của drawer phiếu dịch vụ. */
export enum GarageCaseDrawerSection {
  DETAIL = "detail",
  CUSTOMER = "customer",
  HISTORY = "history",
}

/** Chế độ xem bên trong tab Chi tiết. */
export enum GarageCaseDetailView {
  QUOTE = "quote",
  FINANCIALS = "financials",
  LINKED_DOCS = "linkedDocs",
}

export interface GarageCaseDrawerBadges {
  /** Số cấn trừ và hóa đơn liên kết. */
  documents?: number;
  customerCases?: number;
  historyItems?: number;
}

export interface GarageCaseDrawerPanels {
  quote?: React.ReactNode;
  financials?: React.ReactNode;
  linkedDocs?: React.ReactNode;
  customer?: React.ReactNode;
  history?: React.ReactNode;
}

export interface GarageCaseDrawerEdit {
  editing: boolean;
  /** Có thay đổi chưa lưu: mở khóa nút Lưu và bắt xác nhận khi đóng. */
  dirty: boolean;
  saving: boolean;
  /** Bỏ trống khi không được sửa. */
  onStart?: () => void;
  onCancel: () => void;
  onSave: () => void;
}

export interface GarageCaseDrawerSync {
  syncing: boolean;
  /** Phiếu không có nguồn KGara (nhập tay) thì khóa nút. */
  available: boolean;
  onSync: () => void;
}

export interface GarageCaseDrawerProps {
  /** Bỏ trống khi không được đồng bộ. */
  sync?: GarageCaseDrawerSync;
  /** Bỏ trống: drawer chỉ xem. */
  edit?: GarageCaseDrawerEdit;
  open: boolean;
  onClose: () => void;
  /** Bỏ trống khi phiếu chưa tải xong. */
  caseRecord?: Pick<GarageCaseListItem, "caseCode" | "statusName">;
  loading?: boolean;
  error?: string | null;
  section: GarageCaseDrawerSection;
  onSectionChange: (section: GarageCaseDrawerSection) => void;
  detailView: GarageCaseDetailView;
  onDetailViewChange: (view: GarageCaseDetailView) => void;
  badges?: GarageCaseDrawerBadges;
  panels: GarageCaseDrawerPanels;
  rightPanel?: React.ReactNode;
  /** Cột phải riêng của chế độ Tài chính; bỏ trống dùng `rightPanel`. */
  financialsRightPanel?: React.ReactNode;
}
