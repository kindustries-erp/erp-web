import type * as React from "react";
import type { SheetContentProps } from "@/v2/shared/ui/sheet";

export enum V2DrawerSheetSide {
  TOP = "top",
  BOTTOM = "bottom",
  LEFT = "left",
  RIGHT = "right",
  FLOATING = "floating",
}

export interface V2DrawerSheetProps {
  open: boolean;
  /** Yêu cầu đóng (Esc, bấm nền); đi qua luồng đóng của drawer (có thể hỏi xác nhận) */
  onRequestClose: () => void;
  side: V2DrawerSheetSide | NonNullable<SheetContentProps["side"]>;
  /** Tiêu đề cho trình đọc màn hình (sr-only), do bên gọi đã dịch */
  title: string;
  className?: string;
  style?: React.CSSProperties;
  overlayStyle?: React.CSSProperties;
  /** Chế độ modal của Radix Dialog. Mặc định true. Đặt false khi có drawer/modal/popover con mở chồng lên để không khóa scroll ngoài. */
  modal?: boolean;
  /** Ẩn lớp phủ tối nền (dùng khi ghim hoặc thu nhỏ drawer). */
  hideOverlay?: boolean;
  /** Giữ lớp phủ để bắt click nhưng không tô màu (drawer nằm dưới drawer khác, tránh cộng dồn độ tối). */
  isOverlayTransparent?: boolean;
  /** Chặn tự đóng khi bấm ra ngoài hoặc nhấn Esc (dùng khi ghim hoặc thu nhỏ). */
  preventOutsideClose?: boolean;
  /** Chặn Radix Escape khi component cha tự xử lý Escape theo stack. */
  disableEscapeDismiss?: boolean;
  /** Giữ DOM mounted nhưng ẩn hoàn toàn khi drawer đang thu nhỏ vào dock. */
  isMinimized?: boolean;
  onPointerDown?: React.PointerEventHandler<HTMLDivElement>;
  children: React.ReactNode;
}
