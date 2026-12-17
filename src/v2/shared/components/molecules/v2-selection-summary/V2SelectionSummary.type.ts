import type { V2SubtotalVariant } from "../v2-subtotal-summary-cell/V2SubtotalSummaryCell.type";

/** Một chỉ số của các dòng đã chọn (lấy từ khai báo `summary` của cột bảng). */
export interface V2SelectionSummaryMetric {
  key: string;
  label: string;
  unit?: string;
  variant: V2SubtotalVariant;
  value: number;
}

export interface V2SelectionSummaryProps {
  /** Số dòng đang chọn; bằng 0 thì không hiển thị gì */
  count: number;
  /** Mọi chỉ số của các dòng đã chọn, hiện đầy đủ trong popover */
  metrics: V2SelectionSummaryMetric[];
  /** Chỉ số hiện trên chip; không truyền thì lấy chỉ số đầu tiên */
  primaryKey?: string;
  /** Locale định dạng số, mặc định vi-VN */
  locale?: string;
  className?: string;
}
