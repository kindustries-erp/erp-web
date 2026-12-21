import type * as React from "react";
import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type { V2StandardDrawerProps } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type {
  GarageCaseDetail,
  GarageCaseListItem,
  GarageCaseOrigin,
} from "../../cases";
import type { GarageCaseStatus } from "../../kanban/garageCaseKanban.type";
import type { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";

/** Các tab chính của drawer phiếu dịch vụ. */
export enum GarageCaseDrawerSection {
  DETAIL = "detail",
  FINANCIALS = "financials",
  /** Dịch vụ xuất hóa đơn (hạng mục hóa đơn riêng); ít dùng nên tách khỏi Chi tiết. */
  INVOICE_LINES = "invoice-lines",
  CUSTOMER = "customer",
  HISTORY = "history",
}

export interface GarageCaseDrawerBadges {
  /** Số cấn trừ và hóa đơn liên kết. */
  documents?: number;
  customerCases?: number;
  historyItems?: number;
}

export interface GarageCaseDrawerPanels {
  /** Đầu phiếu, thông tin báo giá và bảng hạng mục. */
  entry?: React.ReactNode;
  financials?: React.ReactNode;
  /** Dịch vụ thực làm (chỉ xem) và dịch vụ xuất hóa đơn. Bỏ trống thì ẩn tab. */
  invoiceLines?: React.ReactNode;
  customer?: React.ReactNode;
  history?: React.ReactNode;
}

export interface GarageCaseDrawerEdit {
  editing: boolean;
  /** Có thay đổi chưa lưu: mở khóa nút Lưu và bắt xác nhận khi đóng. */
  dirty: boolean;
  saving: boolean;
  /** Khóa nút Lưu theo điều kiện riêng; bỏ trống là khóa khi chưa `dirty`. */
  saveDisabled?: boolean;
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
  /** Phiếu xe bảo hiểm: menu có thêm Quyết toán lệnh. */
  insurance?: boolean;
}

/** Đổi trạng thái ở cạnh mã phiếu; bỏ trống (không quyền, chưa tải) thì chỉ hiện badge. */
export interface GarageCaseDrawerStatusChange {
  status: GarageCaseStatus;
  origin: GarageCaseOrigin;
  onChange: (status: GarageCaseStatus) => void;
  saving?: boolean;
}

export interface GarageCaseDrawerEntryProgress {
  headerDone: boolean;
  headerError?: boolean;
  quoteDone: boolean;
  quoteError?: boolean;
  linesCount: number;
  linesError?: boolean;
}

export interface GarageCaseDrawerProps {
  statusChange?: GarageCaseDrawerStatusChange;
  entryProgress?: GarageCaseDrawerEntryProgress;
  /** Bỏ trống: không có menu In báo giá. */
  print?: GarageCaseDrawerPrint;
  /** Bỏ trống khi không được đồng bộ. */
  sync?: GarageCaseDrawerSync;
  /** Bỏ trống: drawer chỉ xem. */
  edit?: GarageCaseDrawerEdit;
  open: boolean;
  onClose: () => void;
  /** Bỏ trống khi phiếu chưa tải xong. `invoiceLinesSummary` để hiện badge hóa đơn lệch tổng. */
  caseRecord?: Pick<GarageCaseListItem, "caseCode" | "statusName"> &
    Partial<Pick<GarageCaseDetail, "invoiceLinesSummary">>;
  loading?: boolean;
  error?: string | null;
  section?: GarageCaseDrawerSection;
  onSectionChange?: (section: GarageCaseDrawerSection) => void;
  badges?: GarageCaseDrawerBadges;
  panels: GarageCaseDrawerPanels;
  rightPanel?: React.ReactNode;
  /** Cột phải riêng của chế độ Tài chính; bỏ trống dùng `rightPanel`. */
  financialsRightPanel?: React.ReactNode;
  /** Mở drawer Chứng từ liên kết từ nút ở footer. */
  onOpenLinkedDocs?: () => void;
  /** Nhân bản phiếu: mở form tạo phiếu điền sẵn (module quyết định theo quyền tạo). */
  onClone?: () => void;
  /** Mở đối chiếu thu chi bằng file Excel của phiếu (module quyết định theo quyền). */
  onReconcile?: () => void;
  linkedDocsCount?: number;
  miniView?: V2StandardDrawerProps["miniView"];
  /** Chế độ tạo mới: luôn ở EDIT, 2 cột không tab, không hiện badge trạng thái. */
  createMode?: boolean;
  id?: string;
  title?: string;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  saveLabel?: string;
  cancelLabel?: string;
  saveDisabled?: boolean;
  /** Nút thêm ở chân drawer khi đang nhập hoặc sửa, đặt trước nút Hủy (module quyết định theo quyền). */
  extraActions?: DrawerAction[];
}

export type CasesGarageDrawerProps = GarageCaseDrawerProps;
