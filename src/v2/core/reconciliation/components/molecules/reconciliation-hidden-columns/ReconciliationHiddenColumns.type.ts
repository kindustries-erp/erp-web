import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";

export interface ReconciliationHiddenColumnsProps {
  columns: SheetGridColumn[];
  /** Cột đang ẩn mà có ô đã điền. */
  filledKeys?: string[];
  /** Không truyền `keys` thì hiện lại tất cả. */
  onShow: (keys?: string[]) => void;
}
