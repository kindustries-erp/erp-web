import type { ReactNode } from "react";

/** Một ô trong lưới trường của drawer: nhãn, lỗi và phần render nội dung */
export interface V2DrawerFieldItem {
  key: string;
  label: string;
  required?: boolean;
  error?: string;
  /** Class riêng của ô (ví dụ `sm:col-span-2`); bị bỏ khi lưới chỉ có 1 cột */
  className?: string;
  render: () => ReactNode;
}

export interface V2DrawerFieldGridProps {
  fields: V2DrawerFieldItem[];
  /** 3 hoặc 4: lưới dày cho form nhập nhanh (1 cột mobile, 2 cột sm, 3/4 cột lg). */
  columns?: 1 | 2 | 3 | 4;
  /**
   * `top` (mặc định): nhãn nằm trên ô. `left`: mỗi trường một dòng, nhãn bên trái và ô bên phải
   * (kiểu panel số liệu gọn); khi đó `columns` và `className` của ô không áp dụng.
   */
  labelPosition?: "top" | "left";
}
