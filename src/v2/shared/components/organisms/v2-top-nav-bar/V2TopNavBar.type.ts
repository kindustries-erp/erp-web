import type * as React from "react";
import type {
  V2BaseProps,
  V2NavItem,
  V2NavSectionData,
} from "@/v2/shared/types";

/** Biến thể thanh Top-Nav (phẳng liền khối hoặc card nổi) */
export enum V2TopNavBarVariant {
  SEAMLESS = "seamless",
  FLOATING = "floating",
}

export type V2TopNavUserMenuProp =
  | React.ReactNode
  | ((opts: { collapsed: boolean }) => React.ReactNode);

export interface V2TopNavBarProps extends V2BaseProps<HTMLElement> {
  sections?: V2NavSectionData[];
  items?: V2NavItem[];
  activeId?: string;
  onNavigate?: (item: V2NavItem) => void;
  /** Bấm tên nhóm có `processGroup`: mở trang quy trình của nhóm. */
  onSectionOpen?: (section: V2NavSectionData) => void;
  onItemContextMenu?: (item: V2NavItem, event: React.MouseEvent) => void;
  appName?: string;
  logoUrl?: string;
  onClickLogo?: () => void;
  onSearchClick?: () => void;
  userMenuNode?: V2TopNavUserMenuProp;
  notificationNode?: React.ReactNode;
  hideNavigation?: boolean;
  variant?: V2TopNavBarVariant;
}
