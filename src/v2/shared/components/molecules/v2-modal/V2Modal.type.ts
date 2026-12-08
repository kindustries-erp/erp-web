import * as React from "react";

export type V2ModalSize = "sm" | "md" | "lg" | "xl" | "2xl" | "screen" | "full";

export interface V2ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: V2ModalSize;
  hideCloseButton?: boolean;
  hideOverlay?: boolean;
  /** Chế độ modal của Radix Dialog (mặc định true). Đặt false khi cần mở drawer/modal khác đè lên trên. */
  modal?: boolean;
  /** Chặn tự đóng khi click ra ngoài nội dung modal (hữu ích với modal fullscreen không khóa tương tác). */
  disableInteractOutsideClose?: boolean;
  style?: React.CSSProperties;
  closeAriaLabel?: string;
  className?: string;
  /** Class cho lớp phủ nền, ví dụ z-index khi modal mở trên drawer xếp chồng */
  overlayClassName?: string;
  bodyClassName?: string;
  headerClassName?: string;
  footerClassName?: string;
}
