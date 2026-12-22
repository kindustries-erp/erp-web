import type * as React from "react";

export type V2NumberInputSize = "xs" | "sm" | "md" | "lg";

export interface V2NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "type" | "min" | "max" | "size"
> {
  /** `null` là ô trống */
  value: number | null;
  onValueChange: (value: number | null) => void;
  /** Kích thước ô nhập (mặc định "sm" = h-8 text-sm đồng bộ hệ thống) */
  size?: V2NumberInputSize;
  sizeVariant?: V2NumberInputSize;
  /** Số chữ số thập phân tối đa (mặc định 0 = số nguyên) */
  decimals?: number;
  min?: number;
  max?: number;
  allowNegative?: boolean;
  /** Locale dùng để hiển thị dấu phân cách nghìn khi không gõ (mặc định `vi-VN`) */
  locale?: string;
  /** Trạng thái chỉ xem / chưa kích hoạt (readOnly, không focus ring, không cursor) */
  inactive?: boolean;
  /** Hiện nút mở nhanh máy tính fx-570ES ở mép trái (mặc định `true`; tự ẩn khi disabled/inactive/readOnly) */
  showCalculator?: boolean;
  /** Nhãn hiển thị trên thanh đích của máy tính khi liên kết từ ô nhập này */
  calculatorLabel?: string;
}
