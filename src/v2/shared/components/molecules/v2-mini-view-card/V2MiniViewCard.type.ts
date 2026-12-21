import type * as React from "react";
import type {
  MiniViewCustomRenderer,
  MiniViewDocType,
  MiniViewEntry,
  MiniViewFieldItem,
  MiniViewStatsLayout,
  MiniViewTabLink,
} from "@/v2/shared/stores/useV2MiniViewStore";

export interface MiniViewLineSummary {
  id?: string;
  name: string;
  qty?: string | number;
  total?: string | number;
}

export interface MiniViewDetailSection {
  title: string;
  fields: MiniViewFieldItem[];
}

export interface MiniViewExtraAction {
  key: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
}

export interface MiniViewResolvedData {
  loading: boolean;
  error?: string | null;
  title?: string;
  subtitle?: string;
  statusLabel?: string;
  icon?: React.ReactNode;
  /** 3–5 thông số cốt lõi hiển thị trực tiếp trên thẻ Mini Card */
  summaryFields: MiniViewFieldItem[];
  /** Toàn bộ nhóm thông số cơ bản (chỉ view, không API tài chính/cấn trừ) hiện trong V2Popover */
  detailSections?: MiniViewDetailSection[];
  /** Các dòng hạng mục/sản phẩm rút gọn từ chính response detail cơ bản */
  lineItems?: MiniViewLineSummary[];
  notes?: string;
  /** Danh sách tab liên quan để nhảy thẳng khi bấm mở Full Drawer */
  tabs?: MiniViewTabLink[];
  /** Custom JSX render vùng stats từ adapter */
  renderStats?: MiniViewCustomRenderer;
  /** Custom JSX render nội dung popover từ adapter */
  renderPopover?: MiniViewCustomRenderer;
  statsLayout?: MiniViewStatsLayout;
  /** Ẩn nút Xem nhanh chi tiết (dùng cho Mini Canvas tự hiển thị sơ đồ trực tiếp) */
  hideQuickPopover?: boolean;
  /** Nhãn tùy biến cho nút mở Full Drawer ở chân thẻ */
  openFullLabel?: string;
  /** Các nút thao tác phụ ở chân thẻ (vd: mở Sơ đồ mini) */
  extraActions?: MiniViewExtraAction[];
  /** Mở Full Drawer tương ứng (mở tại chỗ ở mọi trang qua Global Host) */
  onOpenFullDrawer?: (tabKey?: string) => void;
}

export type MiniViewAdapterHook = (
  entry: MiniViewEntry,
) => MiniViewResolvedData;

export type MiniViewAdapterRegistry = Partial<
  Record<MiniViewDocType, MiniViewAdapterHook>
>;

export interface V2MiniViewCardProps {
  entry: MiniViewEntry;
  useAdapter?: MiniViewAdapterHook;
  extraProps?: Record<string, unknown>;
  renderStats?: MiniViewCustomRenderer;
  renderPopover?: MiniViewCustomRenderer;
  statsLayout?: MiniViewStatsLayout;
  /** Cho phép hiển thị nút Mở Full Drawer (mặc định kiểm tra RBAC theo docType) */
  canOpenFullDrawer?: boolean;
  className?: string;
  icon?: React.ReactNode;
}
