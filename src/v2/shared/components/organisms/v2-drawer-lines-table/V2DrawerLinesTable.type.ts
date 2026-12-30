import type * as React from "react";

/** Cột của bảng dòng chứng từ trong drawer. Độ rộng tính bằng px; cột `grow` nhận phần còn lại. */
export interface V2DrawerLinesColumn {
  id: string;
  header: React.ReactNode;
  /** Tooltip cho header khi bị cắt bớt */
  headerTitle?: string;
  /** Độ rộng cố định (px). Bỏ qua khi `grow` = true */
  width?: number;
  /** Cột co giãn lấy phần còn lại; `minWidth` làm sàn, `maxWidth` làm trần */
  grow?: boolean;
  minWidth?: number;
  maxWidth?: number;
  align?: "left" | "center" | "right";
  /** Cho phép xuống dòng (tên, ghi chú). Mặc định: một dòng, cắt bằng ellipsis */
  wrap?: boolean;
}

/** Nhóm dòng: hàng tiêu đề `label` chèn trước dòng đầu tiên của nhóm */
export interface V2DrawerLinesGroup {
  key: string;
  label: React.ReactNode;
}

export interface V2DrawerLinesTableProps<R> {
  ariaLabel: string;
  columns: V2DrawerLinesColumn[];
  rows: R[];
  getRowKey: (row: R, index: number) => string;
  renderCell: (
    column: V2DrawerLinesColumn,
    row: R,
    index: number,
  ) => React.ReactNode;
  /** Dòng cần tô nổi (ví dụ dòng của tài khoản đang chọn) */
  isRowHighlighted?: (row: R) => boolean;
  /** Chia nhóm dòng; `rows` phải được sắp sẵn để các dòng cùng nhóm nằm liền nhau */
  getRowGroup?: (row: R) => V2DrawerLinesGroup;
  /** Ô tổng ở chân bảng theo id cột; các cột trước cột đầu tiên có giá trị gộp vào nhãn */
  footerCells?: Record<string, React.ReactNode>;
  footerLabel?: React.ReactNode;
  /** Số cột trống đầu hàng footer trước `footerLabel` (ví dụ bỏ qua cột `#`). */
  footerOffsetCols?: number;
  emptyLabel?: React.ReactNode;
  /** Chiều cao tối đa của vùng cuộn; header và chân bảng được dính khi cuộn */
  maxHeight?: string;
  /** Giãn hết chiều cao của khung cha flex-col (bỏ qua `maxHeight`); chỉ bảng cuộn, header và chân bảng dính */
  fillHeight?: boolean;
  /** Bảng nằm trong khung có viền sẵn: bỏ viền và bo góc của bảng, chỉ kẻ vạch trên */
  borderless?: boolean;
}

/** Kích thước và căn lề của một cột, dùng trong cấu hình cột của từng bảng dòng */
export type V2DrawerLinesLayout = Pick<
  V2DrawerLinesColumn,
  "width" | "grow" | "minWidth" | "maxWidth" | "align" | "wrap"
>;
