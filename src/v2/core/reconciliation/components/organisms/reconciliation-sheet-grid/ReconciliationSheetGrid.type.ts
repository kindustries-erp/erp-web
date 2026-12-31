import type * as React from "react";
import type { SheetSelectionStats } from "../../../domain/rules/sheetSelection.rule";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridEdit,
  SheetGridEditor,
  SheetGridRow,
  SheetGridTotal,
  SheetGridViewState,
} from "../../../domain/types/sheetGrid.types";

/** Các phần của lưới để trang tự xếp vào khung của mình. */
export interface SheetGridParts {
  /** Ô địa chỉ và ô nhập. */
  formulaBar: React.ReactNode;
  grid: React.ReactNode;
  /** Thống kê vùng chọn, đưa vào thanh tab sheet. */
  stats: SheetSelectionStats | null;
}

export interface ReconciliationSheetGridProps {
  /** Đổi giá trị này (chuyển sheet) thì bỏ vùng chọn và về đầu bảng. */
  sheetKey?: string;
  /** Có: nhớ độ rộng cột trên máy theo khóa này. */
  widthsKey?: string;
  /** Không truyền thì xếp thanh nhập trên, lưới dưới. */
  children?: (parts: SheetGridParts) => React.ReactNode;
  ariaLabel: string;
  columns: SheetGridColumn[];
  /** Hàng đã lọc và sắp xếp (`applySheetView`). */
  rows: SheetGridRow[];
  totals?: SheetGridTotal[];
  view: SheetGridViewState;
  onViewChange: (view: SheetGridViewState) => void;
  describeCell?: (rowId: string, key: string) => SheetGridCellView | undefined;
  /** Gọi khi mở ô hoặc dán, nên danh sách chọn chỉ dựng lúc cần. */
  getEditor?: (rowId: string, key: string) => SheetGridEditor;
  /** `skipped`: số ô không nhận được (sai kiểu, ô chỉ xem, quá hàng cuối). */
  onEdit?: (edits: SheetGridEdit[], skipped: number) => void;
  /** Ctrl+Z, Ctrl+Y, Ctrl+S, Ctrl+F khi con trỏ ở lưới. */
  onUndo?: () => void;
  onRedo?: () => void;
  onSave?: () => void;
  onFind?: () => void;
  onOpenLink?: (rowId: string, key: string) => void;
  onRemoveRow?: (rowId: string) => void;
  /** Cuộn tới và tô hàng này. */
  highlightRowId?: string | null;
  emptyLabel: string;
}

/** Ô đi tới sau khi ghi. */
export type SheetGridStep = "up" | "down" | "left" | "right";

export interface SheetGridActiveCell {
  rowId: string;
  key: string;
  /** Ký tự vừa gõ để mở ô. */
  initial?: string;
}
