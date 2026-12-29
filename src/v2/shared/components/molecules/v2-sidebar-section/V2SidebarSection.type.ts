import type { ReactNode } from "react";
import type { V2BaseProps } from "@/v2/shared/types";

export interface V2SidebarSectionProps extends V2BaseProps {
  label?: string;
  isCollapsed?: boolean;
  defaultOpen?: boolean;
  onToggle?: () => void;
  /**
   * Có thì tên nhóm là một nút riêng (mở trang quy trình của nhóm), mũi tên
   * mới là nút thu gọn. Không có thì cả dòng tiêu đề thu gọn nhóm như cũ.
   */
  onLabelClick?: () => void;
  children: ReactNode;
}
