export type V2ProgressTone =
  | "primary"
  | "emerald"
  | "amber"
  | "rose"
  /** Xám trung tính theo token, dùng cho tổng và trạng thái trung lập */
  | "neutral";

export enum V2ProgressSize {
  /** Thanh 8px bo tròn, dùng cho tiến trình có nhãn. */
  DEFAULT = "default",
  /** Vạch 2px không bo, dùng làm chỉ báo phụ (tiến độ cuộn, đáy thanh điều hướng). */
  HAIRLINE = "hairline",
}

export interface V2ProgressProps {
  /** 0–100. Bỏ trống nghĩa là chưa biết tiến độ (thanh nhấp nháy) */
  value?: number;
  tone?: V2ProgressTone;
  /** Màu thanh cụ thể (bảng màu biểu đồ), thay cho `tone` */
  color?: string;
  /** Nhãn hiển thị phía trên thanh (đã dịch) */
  label?: string;
  /** Hiện phần trăm bên phải nhãn */
  showValue?: boolean;
  /** Độ dày thanh; mặc định `default`. */
  size?: V2ProgressSize | `${V2ProgressSize}`;
  className?: string;
}
