export interface V2PeriodBarProps {
  /** Kỳ đang xem: `yyyy-MM`, `yyyy-Qn` hoặc `yyyy` */
  value: string;
  onValueChange: (value: string) => void;
  /** Ghi chú bên phải (đã dịch), ví dụ đơn vị tính của biểu đồ */
  note?: string;
  /** Mốc hiện tại, chỉ truyền trong story và test */
  now?: Date;
  className?: string;
}
