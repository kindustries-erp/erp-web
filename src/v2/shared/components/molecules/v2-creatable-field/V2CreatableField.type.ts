import type * as React from "react";

export interface V2CreatableFieldProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Ô chọn đứng sau nút + (V2Combobox, V2AutocompleteInput…). */
  children: React.ReactNode;
  /** Bấm + để tạo mới. Bỏ trống (vd. không có quyền tạo) thì không có nút, chỉ còn ô chọn. */
  onCreate?: () => void;
  /** Nhãn của nút + (aria-label và tooltip), vd. "Thêm khách hàng". */
  createLabel: string;
  /** Khóa nút + (ô chọn tự khóa theo props của nó). */
  createDisabled?: boolean;
}
