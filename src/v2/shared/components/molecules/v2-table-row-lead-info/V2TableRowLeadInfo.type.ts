/** Một thông tin chọn được cho khối nổi bên trái của dòng */
export interface V2LeadInfoItem<T> {
  /** Trùng khóa cột tương ứng của bảng: khối hiện khi cột đó đã cuộn khuất */
  key: string;
  label: string;
  /** Chữ hiển thị; rỗng thì hiện "—" */
  value: (row: T) => string | null | undefined;
  className?: (row: T) => string | undefined;
  /** Độ rộng (px) để thẳng hàng giữa các dòng; bỏ trống thì chiếm phần còn lại */
  width?: number;
}

export interface V2TableRowLeadInfoProps<T> {
  row: T;
  items: V2LeadInfoItem<T>[];
}
