import type { V2DateRange, V2OperatorFilter } from "@/v2/shared/types/v2-table";

/** Lưới đối soát trên web: cột cố định như file Excel, chỉ một số ô điền được. */
export type SheetGridValue = string | number | null;
export type SheetGridFlow = "in" | "out";
export type SheetGridFormat = "money" | "percent" | "date" | "int" | "text";

/** Khu vực của cột: thông tin gốc, nơi điền, số tự tính. */
export type SheetGridZone = "info" | "fill" | "calc";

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
  /** Cột này điền gì: hiện khi rê chuột vào tên cột và ở bảng hướng dẫn. */
  hint?: string;
  /** Điền vào đây chỉ lưu nháp, không ghi vào hệ thống. */
  draftOnly?: boolean;
  /** Ẩn sẵn tới khi người dùng bật ở nút Cột. */
  hiddenByDefault?: boolean;
  /** Tính từ thứ tự khai cột (`arrangeColumns`); sheet không có cột điền thì không có. */
  zone?: SheetGridZone;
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
  /** Tên khác vẫn nhận khi dán (vd. tên không kèm tài khoản). */
  aliases?: string[];
  /** Ít khi cần: giấu sau ô tích `moreLabel` của danh sách. */
  extra?: boolean;
}

export type SheetGridEditor =
  | { type: "text" | "money" | "date" }
  | {
      type: "select";
      options: SheetGridOption[];
      /** Lựa chọn đang có, khi ô hiện nhãn khác với giá trị. */
      current?: string | null;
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
  /** Nối vào gợi ý khi rê chuột (vd. vì sao ô bị khóa). */
  hint?: string;
  /** Do chứng từ khác giữ nên chỉ xem: hiện ổ khóa và chữ này sau nội dung. */
  lockedBy?: string;
  /** Hàng sau của cùng chứng từ: ô mã hiện "↳ mã", ô khác để trống. Giá trị vẫn có để lọc, sắp xếp, tải file. */
  repeat?: "code" | "blank";
  /** Ô trống có gợi ý điền sẵn kèm nút nhận. */
  suggestion?: SheetGridSuggestion;
  /** Nút + trong ô để thêm một chứng từ nữa; `disabled` thì mờ, `label` nói lý do. */
  add?: { label: string; disabled?: boolean };
}

export interface SheetGridSuggestion {
  text: string;
  /** Gợi ý chắc: chữ xanh lá; không thì chữ mờ, người dùng phải xem lại. */
  strong: boolean;
  acceptLabel: string;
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
