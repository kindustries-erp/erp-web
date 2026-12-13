import type * as React from "react";
import { V2DrawerMode, V2Size, type V2DrawerModeType } from "@/v2/shared/types";
import type {
  V2TabBarVariant,
  V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import type { DrawerAction } from "@/v2/shared/components/molecules/v2-drawer-footer";
import type { DrawerRelatedTabItem } from "@/v2/shared/components/molecules/v2-drawer-related-deck";
import type {
  V2DropdownGroup,
  V2DropdownEntry,
} from "@/v2/shared/components/molecules/v2-dropdown";
import type { MiniViewDrawerConfig } from "@/v2/shared/stores/useV2MiniViewStore";

export type {
  V2TabItemData,
  DrawerAction,
  DrawerRelatedTabItem,
  V2DropdownGroup,
  V2DropdownEntry,
};

/**
 * V2DrawerSize — Kế thừa từ V2Size toàn app, thu hẹp vào các kích thước hợp lệ của Drawer.
 */
export enum V2DrawerSize {
  SM = V2Size.SM,
  MD = V2Size.MD,
  LG = V2Size.LG,
  XL = V2Size.XL,
  FULL = V2Size.FULL,
}

export type V2DrawerSizeType = V2DrawerSize | `${V2DrawerSize}`;
export { V2DrawerMode, type V2DrawerModeType };

export enum V2DrawerLayout {
  ONE_COLUMN = "1-column",
  TWO_COLUMNS = "2-columns",
}

export type V2DrawerLayoutType = V2DrawerLayout | `${V2DrawerLayout}`;

export const V2_DRAWER_SIZE_CLASSES: Record<V2DrawerSizeType, string> = {
  [V2DrawerSize.SM]:
    "w-full min-w-0 max-w-full md:w-[90vw] lg:w-[42vw] xl:w-[38vw] 2xl:w-[32vw] lg:min-w-[420px] lg:max-w-[660px]",
  [V2DrawerSize.MD]:
    "w-full min-w-0 max-w-full md:w-[92vw] lg:w-[60vw] xl:w-[54vw] 2xl:w-[48vw] lg:min-w-[620px] lg:max-w-[980px]",
  [V2DrawerSize.LG]:
    "w-full min-w-0 max-w-full md:w-[95vw] lg:w-[78vw] xl:w-[74vw] 2xl:w-[68vw] lg:min-w-[840px] lg:max-w-[1380px]",
  [V2DrawerSize.XL]:
    "w-full min-w-0 max-w-full md:w-[96vw] lg:w-[93vw] xl:w-[90vw] 2xl:w-[88vw] lg:min-w-[1020px] lg:max-w-[1780px]",
  [V2DrawerSize.FULL]:
    "w-full min-w-0 max-w-full md:w-[98vw] lg:w-[calc(100vw-36px)] xl:w-[calc(100vw-40px)] lg:min-w-[1020px]",
};

export interface V2DrawerChildrenContext {
  activeTabKey: string;
  activeLeftTabKey?: string;
  activeRightTabKey?: string;
}

export type V2DrawerChildren =
  | React.ReactNode
  | ((context: V2DrawerChildrenContext) => React.ReactNode);

export interface V2StandardDrawerProps {
  open: boolean;
  mode?: V2DrawerMode | `${V2DrawerMode}`;
  onClose: () => void;
  onToggleEdit?: () => void;
  /** Quay lại chế độ xem khi đang chỉnh sửa bản ghi có sẵn (không truyền khi đang tạo mới). */
  onCancelEdit?: () => void;

  title: string | React.ReactNode;
  titleExtra?: React.ReactNode;
  /** Thanh mục lục (hoặc nội dung khác) nằm trên header, cùng hàng title. Chỉ hiện trên desktop; mobile không render. */
  headerNav?: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;

  layout?: V2DrawerLayoutType;
  size?: V2DrawerSizeType;
  /** Chế độ modal của Radix Dialog. Mặc định true. Đặt false khi có drawer/modal con mở chồng lên để không khóa scroll ngoài. */
  modal?: boolean;

  // Fullscreen controls
  enableFullscreen?: boolean;
  isFullscreen?: boolean;
  onFullscreenChange?: (isFullscreen: boolean) => void;

  // Pin, Minimize & Resize controls
  enableMinimize?: boolean;
  isMinimized?: boolean;
  onMinimizeChange?: (minimized: boolean) => void;
  enablePin?: boolean;
  isPinned?: boolean;
  onPinChange?: (pinned: boolean) => void;
  enableResize?: boolean;
  widthPx?: number | null;
  onWidthChange?: (widthPx: number | null) => void;
  enableMiniView?: boolean;
  miniView?: MiniViewDrawerConfig;

  // Right panel controls
  collapsibleRightPanel?: boolean;
  isRightPanelCollapsed?: boolean;
  onRightPanelCollapseChange?: (collapsed: boolean) => void;
  stickyRightPanel?: boolean;
  /** Cột phải là vùng làm việc chính: cột trái hẹp cố định, cột phải chiếm phần còn lại. */
  wideRightPanel?: boolean;

  // 1. Header Tabs (Toàn cục qua V2TabBar variant="header")
  tabs?: V2TabItemData[];
  activeTabKey?: string;
  defaultTabKey?: string;
  onTabChange?: (tabKey: string) => void;
  tabBarExtra?: React.ReactNode;

  // 2. Left Sub-Tabs (Optional qua V2TabBar variant="sub")
  leftTabs?: V2TabItemData[];
  activeLeftTabKey?: string;
  defaultLeftTabKey?: string;
  onLeftTabChange?: (subTabKey: string) => void;
  leftTabExtra?: React.ReactNode;

  // 3. Right Sub-Tabs (Optional qua V2TabBar variant="underline" mặc định)
  rightTabs?: V2TabItemData[];
  activeRightTabKey?: string;
  defaultRightTabKey?: string;
  onRightTabChange?: (subTabKey: string) => void;
  rightTabExtra?: React.ReactNode;
  /** Biến thể cho leftTabs và rightTabs (mặc định V2TabBarVariant.UNDERLINE) */
  subTabVariant?: V2TabBarVariant;

  // Content Panels
  leftPanel?: React.ReactNode;
  rightPanel?: React.ReactNode;
  children?: V2DrawerChildren;

  // Horizon Divider & Related Deck
  relatedTabs?: DrawerRelatedTabItem[];
  defaultRelatedTabKey?: string;
  defaultRelatedCollapsed?: boolean;
  bottomPanel?: React.ReactNode;
  bottomPanelTitle?: React.ReactNode;
  onRelatedTabChange?: (tabKey: string) => void;
  deckCardClassName?: string;

  // Actions & Footer
  actions?: DrawerAction[];
  actionGroups?: V2DropdownGroup[];
  actionDropdownItems?: V2DropdownEntry[];
  actionDropdownTriggerLabel?: string;
  footerLeft?: React.ReactNode;

  // State guards
  loading?: boolean;
  error?: string | null;
  confirmOnClose?: boolean;
  /** Bật modal xác nhận của V2StandardDrawer trước khi gọi onCancelEdit (mặc định false). */
  confirmOnCancelEdit?: boolean;

  // Multi-drawer stacking & depth
  id?: string;
  stackOffsetPx?: number;
  disableStackOffset?: boolean;
  /** z-index tầng đầu, dùng khi drawer V2 mở chồng lên drawer v1 */
  baseZIndex?: number;

  // Class overrides & Options
  className?: string;
  panelClassName?: string;
  bodyClassName?: string;
  closeAriaLabel?: string;
  floating?: boolean;
  /** Nội dung chiếm hết chiều cao còn lại của drawer (desktop), để section bên trong giãn theo (ví dụ nhật ký tiến trình) */
  fillHeight?: boolean;
  /** Tắt box-shadow cạnh trên/dưới khi cuộn nội dung (mặc định tự bật khi mở drawer từ Canvas) */
  disableScrollShadow?: boolean;
}
