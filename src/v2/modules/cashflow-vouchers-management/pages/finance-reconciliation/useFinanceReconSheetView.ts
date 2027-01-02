import * as React from "react";
import {
  useReconciliationSheetView,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import {
  FINANCE_RECON_FILL_SHEETS,
  isFinanceFillSheet,
  type FinanceReconDraftRow,
  type FinanceReconSheetKey,
  type FinanceReconUiState,
  type SetFinanceReconUi,
} from "../../domain/financeRecon.type";
import { financeReconSheets } from "../../domain/financeReconColumns.rule";
import type { FinanceReconModel } from "../../domain/financeReconModel.rule";
import {
  createFinanceRows,
  financeReconTotals,
  financeRowId,
  financeVerdictOf,
  shownFinanceRows,
} from "../../domain/financeReconSheet.rule";
import { financeReconSheetSpecs } from "../../domain/financeReconWorkbook.rule";
import {
  FINANCE_FIELD_COLUMNS,
  FINANCE_INVOICE_COLUMNS,
} from "./financeReconCells";

export const FINANCE_RECON_MEMORY = "finance-recon";

/** Hàng có ô sẽ ghi, ở cả hai sheet điền. */
function editedRows(draft: FinanceReconDraftRow[]) {
  const ids = new Set<string>();
  for (const row of draft) {
    if (row.kind === "MEMO") continue;
    if (row.kind === "INVOICE") {
      ids.add(financeRowId("invoice", row.invoiceId));
      continue;
    }
    const statement = financeRowId("statement", row.sourceId);
    ids.add(statement);
    if (row.kind === "FIELD") continue;
    const invoice = financeRowId("invoice", row.invoiceId);
    ids.add(invoice);
    ids.add(`${statement}:${row.invoiceId}`);
    ids.add(`${invoice}:${row.sourceId}`);
  }
  return ids;
}

const draftHasColumn = (
  draft: FinanceReconDraftRow[],
  sheet: FinanceReconSheetKey,
  column: string,
) => {
  const field =
    sheet === "invoice"
      ? FINANCE_INVOICE_COLUMNS[column]
      : FINANCE_FIELD_COLUMNS[column];
  if (field) {
    return draft.some(
      (d) => (d.kind === "FIELD" || d.kind === "INVOICE") && d.field === field,
    );
  }
  return (
    ["invoice", "statement", "amount"].includes(column) &&
    draft.some((d) => d.kind === "LINK")
  );
};

interface Input {
  model: FinanceReconModel;
  draft: FinanceReconDraftRow[];
  /** Hàng trống vừa thêm. */
  extra: ReadonlySet<string>;
  ui: FinanceReconUiState;
  setUi: SetFinanceReconUi;
  k: ReconciliationTranslate;
}

/** Năm sheet đưa vào khung xem của core. Sheet nào được xem mới dựng hàng. */
export function useFinanceReconSheetView(input: Input) {
  const { model, draft, extra, setUi, k } = input;
  const { view } = model;
  const rowsOfSheet = React.useMemo(
    () => createFinanceRows({ model, extra, k }),
    [model, extra, k],
  );
  const editedRowIds = React.useMemo(() => editedRows(draft), [draft]);
  const ui = {
    ...input.ui,
    verdict: isFinanceFillSheet(input.ui.sheet)
      ? financeVerdictOf(input.ui.sheet, input.ui.verdict)
      : input.ui.verdict,
  };
  const sheetView = useReconciliationSheetView({
    memory: FINANCE_RECON_MEMORY,
    sheets: financeReconSheets(view.sourceType, k),
    fillSheets: FINANCE_RECON_FILL_SHEETS,
    ui,
    setUi,
    editedRowIds,
    rowsOf: (sheet, columns, state, isKept) =>
      shownFinanceRows(
        rowsOfSheet(sheet),
        sheet,
        columns,
        state,
        view,
        (id) => state.edited && editedRowIds.has(id),
        isKept,
      ),
    countOf: (sheet) => rowsOfSheet(sheet).length,
    totalsOf: (sheet, rows, columns) =>
      financeReconTotals(sheet, rows, columns, k("page.total")),
    specsOf: () => financeReconSheetSpecs(model, rowsOfSheet, k),
    hasDocumentScope: (sheet) => !isFinanceFillSheet(sheet),
    isFilledColumn: (column) => draftHasColumn(draft, ui.sheet, column),
    k,
  });
  return { sheetView, editedRowIds, ui, records: rowsOfSheet(ui.sheet) };
}
