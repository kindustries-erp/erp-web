import * as React from "react";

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
  /** Vị trí hiển thị (Desktop): 'top' | 'right' | 'bottom' | 'left' */
  side?: "top" | "right" | "bottom" | "left";
  /** Canh lề (Desktop): 'start' | 'center' | 'end' */
  align?: "start" | "center" | "end";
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
  /** Style tùy chỉnh cho PopoverContent */
  style?: React.CSSProperties;
}
