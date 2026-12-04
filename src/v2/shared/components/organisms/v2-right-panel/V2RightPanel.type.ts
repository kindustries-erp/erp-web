import type { ReactNode } from "react";
import type { V2BreadcrumbItem } from "../../molecules/v2-breadcrumb";
import type { V2TabEntry } from "../../molecules/v2-tab-bar";
import type { V2BaseProps } from "@/v2/shared/types";

/** Vị trí thanh TabBar trong V2RightPanel */
export enum V2TabBarPosition {
  TOP = "top",
  BOTTOM = "bottom",
}

/** Biến thể khung bao V2RightPanel (card bo góc rời hoặc phẳng liền khối với TopNav) */
export enum V2RightPanelVariant {
  FLOATING = "floating",
  SEAMLESS = "seamless",
}

export interface V2RightPanelProps extends V2BaseProps<HTMLElement> {
  breadcrumbs?: V2BreadcrumbItem[];
  branchName?: string;
  companyName?: string;
  logoUrl?: string;
  onSearchClick?: () => void;
  onBranchClick?: () => void;
  topbarActions?: ReactNode;
  tabs?: V2TabEntry[];
  activeTabId?: string;
  onTabSelect?: (id: string) => void;
  onTabClose?: (id: string) => void;
  onTabPinToggle?: (id: string) => void;
  onTabOpenExternal?: (id: string) => void;
  onTabsReorder?: (newTabs: V2TabEntry[]) => void;
  onTabContextMenu?: (id: string, event: React.MouseEvent) => void;
  contentClassName?: string;
  renderClock?: (clockNode: ReactNode) => ReactNode;
  hideTopbarUtilities?: boolean;
  /** Vị trí hiển thị V2TabBar (mặc định TOP; Google theme dùng BOTTOM ngay trên StatusBar) */
  tabBarPosition?: V2TabBarPosition;
  /** Hiển thị thanh V2TabBar hay ẩn đi (mặc định true) */
  showTabBar?: boolean;
  /** Callback bật/tắt hiển thị thanh V2TabBar */
  onToggleTabBar?: () => void;
  /** Biến thể khung bao panel (mặc định FLOATING; Google theme dùng SEAMLESS liền khối) */
  variant?: V2RightPanelVariant;
  children?: ReactNode;
}
