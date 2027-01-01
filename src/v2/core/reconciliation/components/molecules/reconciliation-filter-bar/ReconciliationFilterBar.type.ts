import type {
  SheetGridColumn,
  SheetGridFilters,
} from "../../../domain/types/sheetGrid.types";

/** Điều kiện ngoài bộ lọc cột (ô tìm, Kết luận). */
export interface ReconciliationFilterExtra {
  id: string;
  label: string;
  summary: string;
  onRemove: () => void;
}

export interface ReconciliationFilterBarProps {
  /** Mọi cột của sheet, kể cả cột đang ẩn. */
  columns: SheetGridColumn[];
  hiddenKeys: string[];
  filters: SheetGridFilters;
  extras?: ReconciliationFilterExtra[];
  shown: number;
  total: number;
  onRemove: (key: string) => void;
  onClear: () => void;
}
