import type * as React from "react";

/** Cách xếp lựa chọn: `stack` thẻ dọc (mặc định), `inline` viên gọn nằm ngang. */
export enum V2RadioCardLayout {
  STACK = "stack",
  INLINE = "inline",
}

export interface V2RadioCardOption<T extends string> {
  value: T;
  label: React.ReactNode;
  description?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface V2RadioCardGroupProps<T extends string> {
  name: string;
  /** Nhãn nhóm, đọc bởi công nghệ hỗ trợ */
  ariaLabel: string;
  options: V2RadioCardOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  /** Mặc định `STACK`. */
  layout?: V2RadioCardLayout;
  className?: string;
}
