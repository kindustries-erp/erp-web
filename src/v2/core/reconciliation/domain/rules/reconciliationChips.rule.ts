import type { ReconciliationFilterBarProps } from "../../components/molecules/reconciliation-filter-bar/ReconciliationFilterBar.type";
import type {
  ReconciliationQuickFilters,
  SetReconciliationQuickFilters,
} from "../types/reconciliationUi.types";

interface Input {
  /** Sheet điền được: lọc theo kết luận và hàng đã sửa. */
  fillable: boolean;
  /** Sheet có chọn Cả năm hay Trong kỳ. */
  scoped: boolean;
  ui: ReconciliationQuickFilters;
  setUi: SetReconciliationQuickFilters;
  k: (key: string) => string;
}

/** Điều kiện đang lọc ngoài bộ lọc cột, để hiện ở hàng bộ lọc và gỡ từng cái. */
export function reconciliationChips({ fillable, scoped, ui, setUi, k }: Input) {
  const chips: NonNullable<ReconciliationFilterBarProps["extras"]> = [];
  const query = ui.query.trim();
  if (query) {
    chips.push({
      id: "query",
      label: k("page.queryChip"),
      summary: `"${query}"`,
      onRemove: () => setUi({ query: "" }),
    });
  }
  if (fillable && ui.edited) {
    chips.push({
      id: "edited",
      label: k("page.editedChip"),
      summary: k("page.editedOnly"),
      onRemove: () => setUi({ edited: false }),
    });
  } else if (fillable && ui.verdict !== "all") {
    chips.push({
      id: "verdict",
      label: k("page.verdictChip"),
      summary: k(`page.verdicts.${ui.verdict}`),
      onRemove: () => setUi({ verdict: "all" }),
    });
  }
  if (scoped && ui.documents === "period") {
    chips.push({
      id: "documents",
      label: k("page.documentsChip"),
      summary: k("page.documents.period"),
      onRemove: () => setUi({ documents: "year" }),
    });
  }
  return chips;
}
