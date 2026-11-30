import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { V2BaseProps } from "@/v2/shared/types";

export interface V2BreadcrumbItem {
  label: string;
  icon?: LucideIcon;
  href?: string;
  onClick?: () => void;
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
