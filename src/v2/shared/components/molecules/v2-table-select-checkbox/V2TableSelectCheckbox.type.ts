import type * as React from "react";

export interface V2TableSelectCheckboxProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "checked" | "onChange" | "type"
> {
  /** true / false, hoặc "indeterminate" khi chỉ chọn một phần trang */
  checked: boolean | "indeterminate";
  onCheckedChange: (
    checked: boolean,
    event?: React.MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Nhãn truy cập bắt buộc (i18n do bên gọi truyền vào) */
  "aria-label": string;
}
