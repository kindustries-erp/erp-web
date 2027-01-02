import type * as React from "react";
import type { V2ContextMenuItem } from "@/v2/shared/components";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";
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

/** Đổi cách xếp cột ngay trên lưới. */
export interface SheetGridLayoutActions {
  /** Số cột đầu đang cố định, đếm cả cột ẩn. */
  pinned: number;
  hasHidden: boolean;
  /** Đưa các cột tới trước cột `before`; `null` là về cuối. */
  onMove: (keys: string[], before: string | null) => void;
  onPin: (pinned: number) => void;
  onHide: (keys: string[]) => void;
  onShowAll: () => void;
}

export interface SheetGridFormulas {
  /** `filtered`: có hàng liên quan đang bị lọc nên không viết được địa chỉ. */
  cell: (
    rowId: string,
    key: string,
  ) => { formula: string } | { filtered: true } | null;
  /** `split`: cột chứa cả thu lẫn chi. */
  total: (key: string, split: boolean) => string | null;
}

export interface ReconciliationSheetGridProps {
  /** Đổi giá trị này (chuyển sheet) thì về ô đã chọn lần trước ở sheet đó, chưa có thì về đầu bảng. */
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
  /** Giá trị để tích chọn khi mở bảng lọc của một cột. */
  getFilterOptions?: (key: string) => V2FilterOption[];
  /** Có: đổi chỗ, cố định, ẩn hiện được cột (`useSheetGridLayout`). */
  layout?: SheetGridLayoutActions;
  /** Công thức của ô tự tính và của hàng tổng, chỉ gọi cho ô đang đứng hoặc đang rê chuột. */
  formulas?: SheetGridFormulas;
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
  /** Ctrl+Shift+PageUp, PageDown: sang sheet trước, sheet sau. */
  onStepSheet?: (step: 1 | -1) => void;
  onOpenLink?: (rowId: string, key: string) => void;
  onRemoveRow?: (rowId: string) => void;
  /** Bấm nút nhận ở ô có `suggestion`. */
  onAcceptSuggestion?: (rowId: string, key: string) => void;
  /** Bấm nút + ở ô có `add`, kể cả khi nút đang mờ để trang nói lý do. */
  onAdd?: (rowId: string, key: string) => void;
  /** Hàng có ô sẽ ghi: tô nền và số dòng. */
  editedRowIds?: ReadonlySet<string>;
  /** Mục chuột phải riêng của hàng. */
  getRowMenu?: (rowId: string) => V2ContextMenuItem[];
  /** Thẻ tóm tắt hàng cạnh ô đang đứng; `null` là ô này không cần. */
  renderRowCard?: (rowId: string, key: string) => React.ReactNode;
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
