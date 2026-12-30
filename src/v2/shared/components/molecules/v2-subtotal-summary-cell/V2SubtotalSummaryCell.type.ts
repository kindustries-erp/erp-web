export type V2SubtotalVariant = "qty" | "amount" | "count" | "label";

/** `page`: hiển thị subtotal trang hiện tại; `total`: hiển thị tổng toàn bộ trang */
export type V2SubtotalDisplayMode = "page" | "total";

/** Số thứ hai dưới số chính, cùng loại số liệu (`variant`); khác 0 thì tô màu cảnh báo (ví dụ còn phải thu). */
export interface V2SubtotalSecondary {
  label: string;
  pageValue: number;
  /** `null` hiển thị "—" */
  totalValue: number | null;
}

export interface V2SubtotalSummaryCellProps {
  /** Loại số liệu: số lượng, thành tiền, số dòng hoặc nhãn "Tổng cộng" */
  variant: V2SubtotalVariant;
  /** Giá trị của trang hiện tại (hoặc số dòng trang hiện tại nếu variant='label') */
  pageValue?: number;
  /** Tổng toàn bộ (grand total) trên mọi trang (hoặc tổng số dòng nếu variant='label'). `null` hiển thị "—" */
  totalValue?: number | null;
  /** Nhãn tùy chọn khi variant === 'label', mặc định "Tổng cộng:" */
  label?: string;
  /** Trang hiện tại, mặc định 1 */
  page?: number;
  /** Tổng số trang, mặc định 1 (không phân trang) */
  totalPages?: number;
  /** Lũy kế từ trang 1 đến trang hiện tại; không truyền thì tự tính khi ở trang 1. `null` hiển thị "—" */
  cumulativeValue?: number | null;
  /** Chế độ hiển thị trên cell, mặc định `page` */
  displayMode?: V2SubtotalDisplayMode;
  /** Tiêu đề chỉ số trong popover, ví dụ "SL nhập kho" */
  metricTitle?: string;
  /** Đơn vị hiển thị sau số lượng, ví dụ "kg", "SKU", "dòng" */
  unit?: string;
  /** Locale định dạng số, mặc định vi-VN */
  locale?: string;
  secondary?: V2SubtotalSecondary;
  className?: string;
}
