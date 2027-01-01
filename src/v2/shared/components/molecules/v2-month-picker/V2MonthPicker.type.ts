export interface V2MonthPickerProps {
  /** Tháng đang chọn, `yyyy-MM` */
  value: string;
  onValueChange: (month: string) => void;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}
