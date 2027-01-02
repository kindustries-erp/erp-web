import type {
  SheetGridFlow,
  SheetGridFormat,
  SheetGridRow,
  SheetGridValue,
} from "./sheetGrid.types";
import type { ReconciliationWorkbookSource } from "../rules/reconciliationWorkbook.rule";

/** Đổi khóa cột và mã hàng thành địa chỉ ô. Cột, hàng hoặc sheet không có trong bảng thì ô đang dựng giữ số. */
export interface ReconciliationFormulaRefs {
  /** Ô cùng hàng. */
  cell: (key: string) => string;
  /** Tổng một cột ở vài hàng của cùng sheet (vd. các hàng của một khoản). */
  sum: (key: string, rowIds: string[]) => string;
  /** Cả cột dữ liệu, kể cả ở sheet khác. */
  range: (key: string, sheet?: string) => string;
}

/** Cột phụ bị ẩn: số mà trang dùng để tính nhưng không hiện. */
export interface ReconciliationHelperColumn<Row> {
  key: string;
  header: string;
  format: SheetGridFormat;
  value: (row: Row) => SheetGridValue;
}

/** Cách tính của một sheet khi chép sang bảng tính. */
export interface ReconciliationSheetSpec<
  Row extends SheetGridRow = SheetGridRow,
> {
  helpers?: ReconciliationHelperColumn<Row>[];
  /** Công thức theo cột, không kèm dấu `=`; `null` thì ô giữ số của trang. */
  formulas: Record<
    string,
    (refs: ReconciliationFormulaRefs, row: Row) => string | null
  >;
  /** Sheet có cả thu lẫn chi: hai hàng tổng. `formula` cho ra chữ "Thu" hoặc "Chi". */
  flow?: {
    of: (row: Row) => SheetGridFlow | undefined;
    formula?: (refs: ReconciliationFormulaRefs) => string;
  };
  /** Chỉ cộng hàng thỏa điều kiện kiểu SUMIFS, trên một cột luôn có nội dung. */
  countWhen?: { key: string; criteria: string };
}

/** Một điều kiện lọc theo cột và các hàng khớp riêng điều kiện đó. */
export interface ReconciliationFormulaFilter {
  key: string;
  rowIds: ReadonlySet<string>;
}

export interface ReconciliationFormulaSource extends ReconciliationWorkbookSource {
  /** Cột và hàng đang không hiện trên trang: vẫn chép, để ở dạng ẩn. Hàng do `filters` giấu thì không kể ở đây. */
  hiddenKeys: readonly string[];
  hiddenRowIds: ReadonlySet<string>;
  filters?: ReconciliationFormulaFilter[];
  spec?: ReconciliationSheetSpec;
}

export interface ReconciliationFormulaLabels {
  total: string;
  totalIn: string;
  totalOut: string;
  flow: string;
  shown: string;
  /** Ghi chú ở ô mà công thức cho ra số khác trang. */
  mismatch: string;
}
