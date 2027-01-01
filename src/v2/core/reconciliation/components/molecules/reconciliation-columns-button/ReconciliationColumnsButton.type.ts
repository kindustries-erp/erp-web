import type { SheetGridColumn } from "../../../domain/types/sheetGrid.types";

export interface ReconciliationColumnsButtonProps {
  /** Mọi cột theo thứ tự đang xếp. */
  columns: SheetGridColumn[];
  hiddenKeys: string[];
  /** Cột đang ẩn mà có ô đã điền. */
  filledKeys?: string[];
  onToggle: (key: string) => void;
  onReorder: (keys: string[]) => void;
  /** Về thứ tự, cột hiện và cột cố định ban đầu. */
  onReset: () => void;
  customized: boolean;
}
