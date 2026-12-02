import type { ReactNode } from "react";
import type { V2BaseProps } from "@/v2/shared/types";
import type { V2BreadcrumbItem } from "../v2-breadcrumb";

export interface V2StatusBarProps extends V2BaseProps<HTMLElement> {
  breadcrumbs?: V2BreadcrumbItem[];
  branchName?: string;
  companyName?: string;
  logoUrl?: string;
  onBranchClick?: () => void;
  statusActions?: ReactNode;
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
