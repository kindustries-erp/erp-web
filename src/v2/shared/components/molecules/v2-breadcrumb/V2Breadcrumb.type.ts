import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type {
  V2BaseProps,
  V2NavItem,
  V2NavSectionData,
} from "@/v2/shared/types";

/** Menu mở dạng popover khi bấm vào một cấp breadcrumb */
export interface V2BreadcrumbMenuData {
  /** Các mục NGANG HÀNG với cấp được bấm (kèm mục con của chúng) */
  section: V2NavSectionData;
  /** Mục đại diện cấp được bấm */
  activeId?: string;
  /** Trang đang mở, để tô trong danh sách mục con */
  currentId?: string;
  onNavigate: (item: V2NavItem) => void;
}

export interface V2BreadcrumbItem {
  label: string;
  icon?: LucideIcon;
  href?: string;
  onClick?: () => void;
  /** Có menu thì cấp này luôn mở popover, kể cả khi `interactive={false}` */
  menu?: V2BreadcrumbMenuData;
}

export interface V2BreadcrumbCascadeProps {
  menu: V2BreadcrumbMenuData;
  onClose: () => void;
}

export interface V2BreadcrumbMenuProps {
  label: string;
  menu: V2BreadcrumbMenuData;
  /** Cấp cuối (trang hiện hành) */
  isCurrent?: boolean;
  icon?: ReactNode;
}

export interface V2BreadcrumbProps extends V2BaseProps<HTMLElement> {
  items: V2BreadcrumbItem[];
  separator?: ReactNode;
  /**
   * Cho phép bấm vào các cấp cha có `href`/`onClick` hay chỉ hiển thị (view-only).
   * Mặc định: `true` để tương thích ngược.
   */
  interactive?: boolean;
  /**
   * Chế độ hiển thị trên màn hình nhỏ di động (< sm):
   * - "last-only" (mặc định): chỉ hiện item cuối cùng (màn hình hiện hành), ẩn các cấp cha và separator.
   * - "full": hiện đầy đủ mọi cấp trên cả mobile và desktop.
   */
  mobileMode?: "last-only" | "full";
}
