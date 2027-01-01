import type { V2DateRange, V2OperatorFilter } from "@/v2/shared/types/v2-table";

/** Lưới đối soát trên web: cột cố định như file Excel, chỉ một số ô điền được. */
export type SheetGridValue = string | number | null;
export type SheetGridFlow = "in" | "out";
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
  /** Cột chỉ chứa tiền thu hoặc chỉ tiền chi: chữ xanh lá hoặc đỏ. */
  flow?: SheetGridFlow;
  /** Số có dấu: dương xanh lá, âm đỏ (vd. chênh lệch thu chi). */
  signed?: boolean;
  /** Không ẩn được. */
  required?: boolean;
  /** Vị trí khi chưa ẩn cột nào; chữ A, B, C theo vị trí này nên nhảy chữ như Excel. */
  position?: number;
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
  /** Ít khi cần: giấu sau ô tích `moreLabel` của danh sách. */
  extra?: boolean;
}

export type SheetGridEditor =
  | { type: "text" | "money" | "date" }
  | {
      type: "select";
      options: SheetGridOption[];
      searchPlaceholder?: string;
      emptyLabel?: string;
      /** Nhãn ô tích để hiện cả lựa chọn `extra`. */
      moreLabel?: string;
      /** Nhãn nút gỡ giá trị đang có. */
      clearLabel?: string;
    };

export type SheetGridBadge = "success" | "warning" | "secondary";

/** Cách hiện một ô, do module quyết định. */
export interface SheetGridCellView {
  editable?: boolean;
  /** Vừa điền, chưa ghi vào hệ thống. */
  filled?: boolean;
  /** Khác số liệu đã lưu: đánh dấu ở góc ô, chuỗi này nối vào gợi ý khi rê chuột. */
  changed?: string;
  /** Đang giữ chứng từ thật: chỉ sửa khi chọn đúng một ô, dán hay kéo cả vùng thì bỏ qua. */
  guarded?: boolean;
  /** Điền được nhưng không thành chứng từ: nền trắng như ô thường. */
  plain?: boolean;
  badge?: SheetGridBadge;
  /** Thu: mũi tên xuống, xanh lá; chi: mũi tên lên, đỏ. */
  flow?: SheetGridFlow;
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

/** Điều kiện lọc của một cột; nhiều phần cùng lúc thì hàng phải đạt hết. */
export interface SheetGridFilter {
  /** Giá trị đã tích; ô trống là `V2_BLANK_VALUE`. */
  values?: string[];
  search?: string;
  operator?: V2OperatorFilter;
  dateRange?: V2DateRange;
}
export type SheetGridFilters = Record<string, SheetGridFilter>;

export interface SheetGridViewState {
  sort: SheetGridSort | null;
  /** Chỉ chứa cột đang lọc. */
  filters: SheetGridFilters;
}

export interface SheetGridTotal {
  label: string;
  /** Cột chứa cả thu lẫn chi ghi hai tổng, không cộng lẫn. */
  cells: Record<string, number | Record<SheetGridFlow, number>>;
}
