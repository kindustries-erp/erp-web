export enum V2ChevronOrientation {
  LEFT = "left",
  RIGHT = "right",
  UP = "up",
  DOWN = "down",
}

export type V2ChevronOrientationInput =
  | V2ChevronOrientation
  | `${V2ChevronOrientation}`;

interface V2DatePickerBaseProps {
  placeholder?: string;
  /** Ngày nhỏ nhất được chọn, dạng `yyyy-MM-dd` */
  minDate?: string;
  /** Ngày lớn nhất được chọn, dạng `yyyy-MM-dd` */
  maxDate?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  /** Lớp thêm cho bảng lịch trên desktop (vd. đổi nền khi nằm trong ô bảng). */
  panelClassName?: string;
  "aria-label"?: string;
}

export interface V2DatePickerProps extends V2DatePickerBaseProps {
  /** `yyyy-MM-dd`, `null` là chưa chọn */
  value: string | null;
  onValueChange: (value: string | null) => void;
  /** Mở/đóng lịch từ bên ngoài, để nhiều picker trên cùng form chỉ mở một cái */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface V2DateRangeValue {
  from?: string;
  to?: string;
}

/** Mốc thời gian chọn nhanh, ví dụ "Tháng này" */
export interface V2DateRangePreset {
  key: string;
  label: string;
  range: () => V2DateRangeValue;
}

export interface V2DateRangePickerProps extends V2DatePickerBaseProps {
  value: V2DateRangeValue;
  onValueChange: (value: V2DateRangeValue) => void;
  /** Danh sách chọn nhanh hiện bên trái lịch (xem `buildV2DatePresets`) */
  presets?: V2DateRangePreset[];
}
