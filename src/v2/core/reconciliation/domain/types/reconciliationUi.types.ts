import type { SheetGridColumn, SheetGridViewState } from "./sheetGrid.types";

/** Sheet chứng từ: mọi chứng từ tải về, hay chỉ trong kỳ đối soát. */
export type ReconciliationDocumentScope = "year" | "period";

/** Phần người dùng đang xem ở trang đối soát; giữ nguyên khi lấy số liệu mới. */
export interface ReconciliationUiState<Sheet extends string = string> {
  sheet: Sheet;
  query: string;
  /** Kết luận đang lọc, tên do module đặt; `all` là không lọc. */
  verdict: string;
  /** Chỉ xem các hàng đã sửa. */
  edited: boolean;
  documents: ReconciliationDocumentScope;
  views: Partial<Record<Sheet, SheetGridViewState>>;
  highlight: string | null;
}

export type SetReconciliationUi<Sheet extends string = string> = (
  patch: Partial<ReconciliationUiState<Sheet>>,
) => void;

/** Phần thanh công cụ và hàng bộ lọc đọc, đổi được. */
export type ReconciliationQuickFilters = Pick<
  ReconciliationUiState,
  "query" | "verdict" | "edited" | "documents"
>;
export type SetReconciliationQuickFilters = (
  patch: Partial<ReconciliationQuickFilters & { highlight: null }>,
) => void;

export const INITIAL_RECONCILIATION_FILTERS: ReconciliationQuickFilters = {
  query: "",
  verdict: "all",
  edited: false,
  documents: "year",
};

/** Sheet trên lưới, cột đã đổi sang cột của lưới. */
export interface ReconciliationSheet<Sheet extends string = string> {
  key: Sheet;
  label: string;
  columns: SheetGridColumn[];
}
