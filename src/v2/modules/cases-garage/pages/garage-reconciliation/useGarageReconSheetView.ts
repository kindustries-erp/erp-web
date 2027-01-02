import * as React from "react";
import {
  useReconciliationSheetView,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import {
  GARAGE_RECON_MEMO_KEY,
  type GarageReconComputed,
  type GarageReconDraftRow,
  type GarageReconSheetKey,
  type GarageReconUiState,
  type GarageReconWebView,
  type SetGarageReconUi,
} from "../../domain/garageReconWeb.type";
import { hasFills } from "../../domain/garageReconWebDraft.rule";
import { garageReconSheetSpecs } from "../../domain/garageReconWorkbook.rule";
import { splitFlowCells } from "../../domain/garageReconWebFlow.rule";
import {
  hasDocumentScope,
  newestDocuments,
  scopeDocuments,
  sheetTotals,
  shownRecords,
  toGridColumns,
  visibleSheets,
} from "../../domain/garageReconWebSheet.rule";

interface Input {
  view: GarageReconWebView;
  computed: GarageReconComputed;
  draft: GarageReconDraftRow[];
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  k: ReconciliationTranslate;
}

const FILL_SHEETS: GarageReconSheetKey[] = ["work"];
export const GARAGE_RECON_MEMORY = "garage-recon";

/** Sáu sheet garage đưa vào khung xem của core. */
export function useGarageReconSheetView({
  view,
  computed,
  draft,
  ui,
  setUi,
  k,
}: Input) {
  const shown = React.useMemo(
    () => newestDocuments(splitFlowCells(computed)),
    [computed],
  );
  const editedRowIds = new Set(draft.filter(hasFills).map((d) => d.id));
  const sheetView = useReconciliationSheetView({
    memory: GARAGE_RECON_MEMORY,
    fillSheets: FILL_SHEETS,
    sheets: visibleSheets(view).map(({ key, label, columns }) => ({
      key,
      label,
      columns: toGridColumns(
        key,
        columns,
        (c) => {
          if (c.key === "upload") return k("page.uploadColumn");
          if (c.signed) return k("page.diffColumn");
          return c.flow ? k(`page.flowColumns.${key}.${c.key}`) : c.header;
        },
        (column) => k(`page.hints.${column}`),
      ),
    })),
    ui,
    setUi,
    editedRowIds,
    rowsOf: (sheet, columns, state, isKept) =>
      shownRecords(
        sheet,
        scopeDocuments(view, sheet, shown[sheet] ?? [], state.documents),
        columns,
        state,
        (id) => editedRowIds.has(id),
        isKept,
      ),
    countOf: (sheet) => shown[sheet]?.length ?? 0,
    totalsOf: (sheet, rows, columns) =>
      sheetTotals(sheet, rows, columns, k("page.total")),
    specsOf: () => garageReconSheetSpecs(view, shown, k),
    hasDocumentScope: (sheet) => hasDocumentScope(view, sheet),
    isFilledColumn: (column) =>
      column !== GARAGE_RECON_MEMO_KEY && draft.some((d) => column in d.cells),
    k,
  });
  return { sheetView, editedRowIds };
}
