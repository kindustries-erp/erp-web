import type { ReactNode } from "react";
import type { V2BaseProps } from "@/v2/shared/types";
import type { V2BreadcrumbItem } from "../v2-breadcrumb";
import type { V2TabEntry } from "../v2-tab-bar";

export interface V2StatusBarTabHandlers {
  tabs?: V2TabEntry[];
  activeTabId?: string;
  showTabBar?: boolean;
  onToggleTabBar?: () => void;
  onTabSelect?: (tabId: string) => void;
  onTabClose?: (tabId: string) => void;
  onTabPinToggle?: (tabId: string) => void;
  onTabOpenExternal?: (tabId: string) => void;
}

export interface V2StatusBarProps
  extends V2BaseProps<HTMLElement>, V2StatusBarTabHandlers {
  breadcrumbs?: V2BreadcrumbItem[];
  branchName?: string;
  companyName?: string;
  logoUrl?: string;
  onBranchClick?: () => void;
  statusActions?: ReactNode;
  /** Slot đặt trước cụm tiện ích (vd: tổng các dòng đã chọn của bảng) */
  selectionSlot?: ReactNode;
  /** Cụm action đặt ngoài cùng bên phải (sau đồng hồ, vd: Bell icon khi ẩn TabBar) */
  endActions?: ReactNode;
  showEnvIndicator?: boolean;
  /** Số tab đang mở hiển thị ở cụm tiện ích bên phải */
  openTabCount?: number;
  /** Hiển thị cụm tiện ích bên phải (mặc định true) */
  showUtilities?: boolean;
  /** Ghi đè múi giờ hiển thị ở đồng hồ footer (mặc định lấy từ store) */
  timezone?: string;
  /** Bọc/thay thế cụm đồng hồ & ngày tháng năm ở góc phải (vd: gắn CalendarPopoverWidget) */
  renderClock?: (clockNode: ReactNode) => ReactNode;
}
