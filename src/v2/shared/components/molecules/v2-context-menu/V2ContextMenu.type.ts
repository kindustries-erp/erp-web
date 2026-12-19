import type { LucideIcon } from "lucide-react";
import type { V2BaseProps } from "@/v2/shared/types";

export enum V2ContextMenuPlacement {
  AUTO = "auto",
  TOP = "top",
  BOTTOM = "bottom",
}

export enum V2ContextMenuItemTone {
  DEFAULT = "default",
  DESTRUCTIVE = "destructive",
}

export interface V2ContextMenuItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
  disabledReason?: string;
  tone?: V2ContextMenuItemTone;
  /** Phím tắt hiển thị canh phải, vd `Ctrl+C` (chỉ để nhìn, không tự gắn phím). */
  shortcut?: string;
  onClick: () => void;
}

export interface V2ContextMenuGroup {
  id: string;
  items: V2ContextMenuItem[];
}

export interface V2ContextMenuPosition {
  x: number;
  y: number;
}

export interface V2ContextMenuProps extends Omit<
  V2BaseProps<HTMLDivElement>,
  "children"
> {
  /** Tọa độ con trỏ chuột; `null` để ẩn menu */
  position: V2ContextMenuPosition | null;
  /** Danh sách nhóm các mục menu, ngăn cách bởi V2Divider */
  groups: V2ContextMenuGroup[];
  /** Callback đóng menu */
  onClose: () => void;
  /** Hướng neo theo trục Y: `V2ContextMenuPlacement.AUTO` (mặc định), `TOP`, `BOTTOM` */
  placement?: V2ContextMenuPlacement;
  /** Chiều rộng tối thiểu ước lượng để clamp viewport */
  minWidth?: number;
  /** Nơi vẽ menu; mặc định `document.body`. Dùng khung đang toàn màn hình khi menu mở từ bên trong nó. */
  portalContainer?: HTMLElement | null;
  /** Đưa focus vào mục đầu khi mở, để dùng được bằng bàn phím. */
  autoFocus?: boolean;
}
