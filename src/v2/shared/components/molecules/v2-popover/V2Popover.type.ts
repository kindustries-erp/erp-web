import type * as React from "react";
import type { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";

export interface V2PopoverProps {
  /** Nút hoặc phần tử kích hoạt Popover */
  trigger?: React.ReactNode;
  /** Children đóng vai trò Trigger nếu không truyền prop trigger */
  children?: React.ReactNode;
  /** Nội dung hiển thị bên trong Popover */
  content: React.ReactNode;
  /** Trạng thái mở (Controlled) */
  open?: boolean;
  /** Callback khi trạng thái mở/đóng thay đổi */
  onOpenChange?: (open: boolean) => void;
  /** Vị trí hiển thị (Desktop): V2PopoverSide */
  side?: V2PopoverSide | `${V2PopoverSide}`;
  /** Canh lề (Desktop): V2PopoverAlign */
  align?: V2PopoverAlign | `${V2PopoverAlign}`;
  /** Khoảng cách từ trigger đến panel (px) */
  sideOffset?: number;
  /** Bật hiệu ứng kính mờ (glassmorphism) */
  glass?: boolean;
  /** Hiển thị mũi tên arrow chỉ vào trigger */
  arrow?: boolean;
  /** Tiêu đề popover (hữu ích cho Mobile Bottom Sheet) */
  title?: React.ReactNode;
  /** Ẩn nút đóng [X] */
  hideCloseButton?: boolean;
  /** Nhãn aria cho nút đóng */
  closeAriaLabel?: string;
  /** Phần tử chứa panel (Desktop). Mặc định portal ra <body>; truyền khung fullscreen để panel không bị ẩn. */
  portalContainer?: HTMLElement | null;
  /** ClassName cho PopoverContent */
  className?: string;
  /** ClassName cho Trigger wrapper */
  triggerClassName?: string;
  /** Chế độ modal chặn tương tác nền */
  modal?: boolean;
  /** Giữ popover luôn mở khi click ra ngoài hoặc bấm Esc; chỉ đóng khi bấm nút Close */
  persistent?: boolean;
  /** Xử lý tương tác ngoài popover (vd: ngăn đóng khi đang mở modal con) */
  onInteractOutside?: (event: Event) => void;
  /** Popover chỉ để xem (Desktop): không nhận focus khi mở, không trả focus về trigger khi đóng */
  disableAutoFocus?: boolean;
  /** Callback khi bấm Esc lúc popover đang mở (Desktop), kể cả khi focus ở ngoài popover */
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  /** Style tùy chỉnh cho PopoverContent */
  style?: React.CSSProperties;
}
