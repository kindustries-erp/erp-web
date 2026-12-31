/** Lưới đối soát trên web: cột cố định như file Excel, chỉ một số ô điền được. */
export type SheetGridValue = string | number | null;
export type SheetGridFormat = "money" | "percent" | "date" | "int" | "text";

export interface SheetGridColumn {
  key: string;
  header: string;
  /** Độ rộng theo px. */
  width: number;
  format: SheetGridFormat;
  /** Nền: cột tính, cột tổng, cột điền. */
  tone?: "total" | "calc" | "fill";
  /** Có cộng ở hàng tổng. */
  sum?: boolean;
  /** Ghim bên trái; các cột ghim phải đứng đầu. */
  pinned?: boolean;
}

export interface SheetGridRow {
  id: string;
  cells: Record<string, SheetGridValue>;
}

export interface SheetGridOption {
  value: string;
  label: string;
  description?: string;
  detail?: string;
  group?: string;
  /** Chữ thêm để tìm (vd. số tiền không dấu chấm). */
  search?: string;
}

export type SheetGridEditor =
  | { type: "text" | "money" | "date" }
  | {
      type: "select";
      options: SheetGridOption[];
      searchPlaceholder?: string;
      emptyLabel?: string;
    };

export type SheetGridBadge = "success" | "warning" | "secondary";

/** Cách hiện một ô, do module quyết định. */
export interface SheetGridCellView {
  editable?: boolean;
  /** Vừa điền, chưa ghi vào hệ thống. */
  filled?: boolean;
  badge?: SheetGridBadge;
  /** Chữ mờ khi ô điền đang trống (vd. "Chọn"). */
  placeholder?: string;
  /** Có: ô là liên kết, bấm để mở chứng từ. */
  link?: boolean;
  /** Có: ô hiện nút bỏ hàng, chuỗi này là nhãn nút. */
  removeLabel?: string;
}

export interface SheetGridEdit {
  rowId: string;
  key: string;
  value: SheetGridValue;
}

export interface SheetGridSort {
  key: string;
  direction: "asc" | "desc";
}

export interface SheetGridViewState {
  sort: SheetGridSort | null;
  /** Lọc "có chứa" theo cột. */
  filters: Record<string, string>;
}

export interface SheetGridTotal {
  label: string;
  cells: Record<string, number>;
}
