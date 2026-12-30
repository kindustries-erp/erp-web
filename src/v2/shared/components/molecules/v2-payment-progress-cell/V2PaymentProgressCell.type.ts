import type * as React from "react";

export interface V2PaymentProgressCellProps {
  /** Tổng phải thu/phải trả; null khi chưa ghi nhận. */
  total: number | null;
  /** Đã thu/đã trả. */
  paid: number;
  /** Còn lại do API tính (web không tự trừ); null khi chưa chốt. */
  balance: number | null;
  /** Nhãn dòng đã thu/đã trả. Mặc định "Đã thu". */
  paidLabel?: string;
  /** Định dạng tiền; mặc định `formatAmount`. */
  formatMoney?: (value: number) => string;
  /**
   * Nội dung popup chi tiết phiếu thu/chi; chỉ render khi mở (để hook bên trong chỉ gọi API lúc cần).
   * Không truyền thì ô không bấm được.
   */
  details?: React.ReactNode;
  /** Tiêu đề popup. */
  detailsTitle?: React.ReactNode;
  /** Dòng trên là số tổng, dòng dưới là còn lại (hoặc đã đủ, chưa chốt); bỏ đã thu và %. */
  totalFirst?: boolean;
  /** Chữ khi đã đủ. Mặc định "Đã đủ". */
  settledLabel?: string;
  /** Chữ khi chưa chốt số còn lại (`totalFirst`). Mặc định "Chưa chốt". */
  openLabel?: string;
  className?: string;
}

/** Một dòng phiếu thu/chi trong popup. */
export interface V2PaymentAllocationItem {
  id: string;
  /** Số phiếu; trống thì hiện nhãn nguồn (`sourceLabel`). */
  code: string;
  sourceLabel?: string;
  date: string | null;
  amount: number;
  /** Dòng phụ: người nộp/nhận, hình thức, phiếu DV... */
  meta?: string;
  /** Có thì dòng bấm được (mở drawer phiếu). */
  onOpen?: () => void;
}

export interface V2PaymentAllocationListProps {
  items: V2PaymentAllocationItem[];
  isLoading?: boolean;
  isError?: boolean;
  formatMoney?: (value: number) => string;
  emptyText?: string;
  /** Dòng cuối: tổng các phiếu đang hiện. */
  showTotal?: boolean;
}
