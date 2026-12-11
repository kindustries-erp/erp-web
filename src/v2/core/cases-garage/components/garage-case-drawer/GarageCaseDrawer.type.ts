import type * as React from "react";
import type { V2StandardDrawerProps } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { GarageCaseListItem, GarageCaseOrigin } from "../../cases";
import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import type { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";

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
}

/** Hai cách xem báo giá, chọn ở góc phải chế độ Chi tiết báo giá. */
export enum GarageCaseQuoteMode {
  /** Đầu phiếu và bảng hạng mục, sửa được khi bấm Chỉnh sửa. */
  ENTRY = "entry",
  /** Phiếu báo giá hoàn chỉnh, chỉ xem. */
  DOCUMENT = "document",
}

export interface GarageCaseDrawerBadges {
  /** Số cấn trừ và hóa đơn liên kết. */
  documents?: number;
  customerCases?: number;
  historyItems?: number;
}

export interface GarageCaseDrawerPanels {
  /** Phiếu báo giá hoàn chỉnh (chế độ Xem phiếu). */
  quote?: React.ReactNode;
  /** Đầu phiếu và bảng hạng mục (chế độ Nhập liệu); bỏ trống thì chỉ có Xem phiếu. */
  entry?: React.ReactNode;
  financials?: React.ReactNode;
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

export interface GarageCaseDrawerPrint {
  /** Bấm một mục của menu In báo giá ở chân drawer. */
  onPrint: (kind: GarageCasePrintKind) => void;
}

/** Đổi trạng thái ở cạnh mã phiếu; bỏ trống (không quyền, chưa tải) thì chỉ hiện badge. */
export interface GarageCaseDrawerStatusChange {
  status: GarageCaseStatus;
  origin: GarageCaseOrigin;
  onChange: (status: GarageCaseStatus) => void;
  saving?: boolean;
}

export interface GarageCaseDrawerProps {
  statusChange?: GarageCaseDrawerStatusChange;
  /** Bỏ trống: không có menu In báo giá. */
  print?: GarageCaseDrawerPrint;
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
  /** Bỏ trống: Nhập liệu khi có `panels.entry`. */
  quoteMode?: GarageCaseQuoteMode;
  onQuoteModeChange?: (mode: GarageCaseQuoteMode) => void;
  badges?: GarageCaseDrawerBadges;
  panels: GarageCaseDrawerPanels;
  rightPanel?: React.ReactNode;
  /** Cột phải riêng của chế độ Tài chính; bỏ trống dùng `rightPanel`. */
  financialsRightPanel?: React.ReactNode;
  /** Mở drawer Chứng từ liên kết từ nút ở footer. */
  onOpenLinkedDocs?: () => void;
  linkedDocsCount?: number;
  miniView?: V2StandardDrawerProps["miniView"];
}
