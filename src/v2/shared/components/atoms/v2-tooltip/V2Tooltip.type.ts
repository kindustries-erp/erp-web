import * as React from "react";
import type { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";

export interface V2TooltipProps {
  /** Nội dung tooltip hiển thị (text hoặc ReactNode) */
  content: React.ReactNode;
  /** Phần tử nhận sự kiện hover/focus */
  children: React.ReactNode;
  /** Vị trí hiển thị: V2PopoverSide (mặc định: V2PopoverSide.TOP) */
  side?: V2PopoverSide | `${V2PopoverSide}`;
  /** Canh lề: V2PopoverAlign (mặc định: V2PopoverAlign.CENTER) */
  align?: V2PopoverAlign | `${V2PopoverAlign}`;
  /** Khoảng cách từ trigger đến panel tooltip (px) (mặc định: 6) */
  sideOffset?: number;
  /** Độ trễ trước khi hiện (ms) (mặc định: 350) */
  delayDuration?: number;
  /** Vô hiệu hóa tooltip */
  disabled?: boolean;
  /** Hiển thị mũi tên arrow chỉ vào trigger (mặc định: true) */
  arrow?: boolean;
  /** ClassName tùy chỉnh cho TooltipContent */
  className?: string;
  /** Cho phép asChild trên trigger */
  asChild?: boolean;
  /** Kích hoạt tooltip khi trigger nhận focus (mặc định: true). Đặt false nếu chỉ muốn hover */
  triggerOnFocus?: boolean;
  /** Trạng thái mở có kiểm soát (tùy chọn) */
  open?: boolean;
  /** Callback khi trạng thái mở thay đổi (tùy chọn) */
  onOpenChange?: (open: boolean) => void;
}
