import type {
  V2BaseProps,
  V2NavItem,
  V2NavSectionData,
} from "@/v2/shared/types";
import type { V2UserMenuRenderProp } from "@/v2/shared/components/molecules/v2-sidebar-bottom";

export type V2SidebarItem = V2NavItem;

export type V2SidebarNavItem = V2NavItem;

export type V2SidebarSectionData = V2NavSectionData;

export interface V2SidebarUserData {
  displayName?: string;
  avatarInitials?: string;
  unreadCount?: number;
}

export interface V2SidebarProps extends V2BaseProps<HTMLElement> {
  sections?: V2SidebarSectionData[];
  items?: V2SidebarItem[];
  activeId?: string;
  onNavigate?: (item: V2SidebarItem) => void;
  /** Bấm tên nhóm có `processGroup`: mở trang quy trình của nhóm. */
  onSectionOpen?: (section: V2SidebarSectionData) => void;
  onItemContextMenu?: (item: V2SidebarItem, event: React.MouseEvent) => void;
  user?: V2SidebarUserData;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  appName?: string;
  logoUrl?: string;
  onClickLogo?: () => void;
  onUserClick?: () => void;
  onNotificationClick?: () => void;
  userMenuNode?: V2UserMenuRenderProp;
  notificationNode?: React.ReactNode;
}
