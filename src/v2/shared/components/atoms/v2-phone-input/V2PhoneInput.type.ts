import type { V2InputProps } from "../v2-input/V2Input.type";

export interface V2PhoneInputProps extends Omit<
  V2InputProps,
  "value" | "defaultValue" | "onChange" | "type"
> {
  /** 9 số thuê bao (không gồm `+84`, không `0` đầu); đang gõ thì có thể ít hơn. */
  value: string;
  /** Nhận số thuê bao đã lọc (bỏ ký tự lạ, bỏ `0`/`+84` đầu, tối đa 9 số). */
  onChange: (local: string) => void;
}
