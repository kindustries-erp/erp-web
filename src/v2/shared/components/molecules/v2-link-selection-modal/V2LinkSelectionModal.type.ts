import type * as React from "react";

export interface V2LinkSelectionModalProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Nội dung: ô tìm kiếm, bảng chọn, phân trang */
  children: React.ReactNode;
  /** Nút phụ bên phải Hủy (ví dụ "Xác nhận" khi chọn nhiều dòng) */
  footerActions?: React.ReactNode;
  /** Cỡ modal; mặc định 2xl để đủ rộng cho bảng nhiều cột */
  size?: "xl" | "2xl" | "screen" | "full";
  /** Lớp z-index khi mở chồng lên drawer (ví dụ drawer Chứng từ liên kết): class cho nội dung modal */
  className?: string;
  /** Class z-index cho lớp phủ nền, đi cùng `className` */
  overlayClassName?: string;
}
