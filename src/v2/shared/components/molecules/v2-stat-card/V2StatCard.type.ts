import type * as React from "react";
import type { V2Tone } from "@/v2/shared/constants/v2Tone";

export type V2StatTrendDirection = "up" | "down" | "flat";

export interface V2StatTrend {
  direction: V2StatTrendDirection;
  /** Nội dung đã dịch, ví dụ "+12% so với tháng trước" */
  label: string;
}

export interface V2StatCardProps {
  /** Nhãn chỉ số (đã dịch) */
  label: string;
  /** Giá trị đã format sẵn; component không tự format số/tiền */
  value: React.ReactNode;
  /** Đơn vị hiển thị sau giá trị, ví dụ "₫" hoặc "HĐ" */
  unit?: string;
  /** Lớp màu của giá trị, ví dụ `text-down-fg` khi âm; giữ nguyên cỡ chữ của thẻ */
  valueClassName?: string;
  icon?: React.ReactNode;
  /** Có thì icon nằm trong ô màu nhạt theo tone */
  iconTone?: V2Tone;
  trend?: V2StatTrend;
  /** Nội dung dưới cùng, ví dụ thanh tỷ lệ; ẩn khi đang tải */
  footer?: React.ReactNode;
  /** Hiển thị khung chờ thay cho giá trị */
  loading?: boolean;
  /** Đổ bóng như `V2OverviewCard`; chỉ bật ở trang tổng quan, trong drawer để phẳng */
  elevated?: boolean;
  className?: string;
}
