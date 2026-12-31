import type {
  SpreadsheetPivotAggregate,
  SpreadsheetPivotDateGroup,
  SpreadsheetPivotShowAs,
  SpreadsheetPivotSort,
} from "../enums/pivot.enum";

/** Cột nguồn (0-based trong sheet nguồn) kèm tên tiêu đề lúc chọn. */
export interface SpreadsheetPivotField {
  col: number;
  title: string;
  dateGroup?: SpreadsheetPivotDateGroup;
}

export interface SpreadsheetPivotValueField {
  col: number;
  title: string;
  aggregate: SpreadsheetPivotAggregate;
}

export interface SpreadsheetPivotFilterField extends SpreadsheetPivotField {
  /** Khóa các giá trị bị bỏ; chuỗi rỗng là ô trống. */
  excluded: string[];
}

export interface SpreadsheetPivotOptions {
  showAs: SpreadsheetPivotShowAs;
  sort: SpreadsheetPivotSort;
  grandTotal: boolean;
  subtotal: boolean;
}

/** Vùng nguồn (0-based, tính cả hai đầu); dòng đầu là tiêu đề. */
export interface SpreadsheetPivotRange {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

/** Cấu hình pivot của một sheet. Khớp `SpreadsheetPivotDto` phía API. */
export interface SpreadsheetPivot {
  sourceSheetId: string;
  range: SpreadsheetPivotRange;
  rows: SpreadsheetPivotField[];
  cols: SpreadsheetPivotField[];
  values: SpreadsheetPivotValueField[];
  filters: SpreadsheetPivotFilterField[];
  options: SpreadsheetPivotOptions;
  /** Nhóm đang thu gọn, mỗi phần tử là `pivotPathKey` của nhóm. */
  collapsed?: string[];
}

/** Chữ do giao diện cấp (đã dịch) để engine ghi vào ô. */
export interface SpreadsheetPivotLabels {
  blank: string;
  /** Dòng, cột tổng cộng cuối bảng. */
  total: string;
  /** Chữ trước tên nhóm ở dòng tổng phụ, ví dụ "Tổng Thợ sơn A". */
  subtotal: string;
  /** Tên cột không có tiêu đề, ví dụ "Cột C". */
  column: string;
  aggregates: Record<SpreadsheetPivotAggregate, string>;
}
