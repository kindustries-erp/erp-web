import * as React from "react";
import type { ReconciliationColumnsButtonProps } from "../components/molecules/reconciliation-columns-button";
import type { ReconciliationFilterBarProps } from "../components/molecules/reconciliation-filter-bar";
import { reconciliationChips } from "../domain/rules/reconciliationChips.rule";
import { sheetGuidance } from "../domain/rules/sheetGuidance.rule";
import type { ReconciliationTranslate } from "../domain/rules/reconciliationText.rule";
import {
  sheetFilterOptions,
  withSheetFilter,
} from "../domain/rules/sheetFilter.rule";
import { EMPTY_SHEET_VIEW } from "../domain/rules/sheetGrid.rule";
import {
  INITIAL_RECONCILIATION_FILTERS,
  type ReconciliationSheet,
  type ReconciliationUiState,
  type SetReconciliationUi,
} from "../domain/types/reconciliationUi.types";
import type {
  ReconciliationFormulaSource,
  ReconciliationSheetSpec,
} from "../domain/types/reconciliationFormula.types";
import type {
  SheetGridColumn,
  SheetGridRow,
  SheetGridTotal,
} from "../domain/types/sheetGrid.types";
import { useReconciliationColumns } from "./useReconciliationColumns";

export interface ReconciliationSheetViewInput<
  Sheet extends string,
  Row extends SheetGridRow,
> {
  /** Tiền tố khóa nhớ cách xếp cột trên máy. */
  memory: string;
  sheets: ReconciliationSheet<Sheet>[];
  /** Các sheet điền được: có lọc theo kết luận và hàng đã sửa. */
  fillSheets: readonly Sheet[];
  ui: ReconciliationUiState<Sheet>;
  setUi: SetReconciliationUi<Sheet>;
  /** Hàng có ô sẽ ghi, của mọi sheet điền. */
  editedRowIds: ReadonlySet<string>;
  /** Hàng của sheet sau khi tìm, lọc, sắp xếp; `isKept`: hàng vừa điền phải ở lại. */
  rowsOf: (
    sheet: Sheet,
    columns: SheetGridColumn[],
    ui: ReconciliationUiState<Sheet>,
    isKept: (id: string) => boolean,
  ) => Row[];
  countOf: (sheet: Sheet) => number;
  totalsOf: (
    sheet: Sheet,
    rows: Row[],
    columns: SheetGridColumn[],
  ) => SheetGridTotal[];
  /** Công thức và cột phụ của từng sheet, dựng lúc chép sang bảng tính. */
  specsOf: () => Record<Sheet, ReconciliationSheetSpec<Row>>;
  /** Sheet chứng từ chọn được Cả năm hay Trong kỳ. */
  hasDocumentScope: (sheet: Sheet) => boolean;
  /** Cột đang có ô đã điền, để nhắc khi cột bị ẩn. */
  isFilledColumn: (column: string) => boolean;
  k: ReconciliationTranslate;
}

const never = () => false;

/** Sheet đang xem ở trang đối soát: cột hiện, hàng sau khi lọc, hàng tổng, các điều kiện đang lọc. */
export function useReconciliationSheetView<
  Sheet extends string,
  Row extends SheetGridRow,
>(input: ReconciliationSheetViewInput<Sheet, Row>) {
  const { sheets, ui, setUi, k, rowsOf, editedRowIds } = input;
  const { columnsOf, actionsOf } = useReconciliationColumns(input.memory);
  const sheet = sheets.find((s) => s.key === ui.sheet) ?? sheets[0];
  const { key } = sheet;
  const isFill = (target: Sheet) => input.fillSheets.includes(target);

  // Hàng vừa điền ở lại dù không còn khớp bộ lọc; đổi bộ lọc thì bỏ.
  const filterId = JSON.stringify([
    ui.query,
    ui.verdict,
    ui.edited,
    input.fillSheets.map((s) => ui.views[s]?.filters ?? {}),
  ]);
  // Hết hàng đã sửa (vừa bỏ, hoặc vừa ghi xong) thì bỏ lọc, để không còn bảng trống.
  const stale = ui.edited && editedRowIds.size === 0;
  React.useEffect(() => {
    if (stale) setUi({ edited: false });
  }, [stale, setUi]);
  const [kept, setKept] = React.useState({ filterId, ids: [] as string[] });
  const keptIds = new Set(kept.filterId === filterId ? kept.ids : []);
  const shownRows = (target: Sheet, columns: SheetGridColumn[], state = ui) =>
    rowsOf(
      target,
      columns,
      state,
      isFill(target) ? (id) => keptIds.has(id) : never,
    );

  const { all, visible, hidden } = columnsOf(sheet);
  const layout = actionsOf(sheet);
  const gridView = ui.views[key] ?? EMPTY_SHEET_VIEW;
  const rows = shownRows(key, all);
  const withView = (target: Sheet, next: typeof gridView) => ({
    ...ui.views,
    [target]: next,
  });
  /** Bỏ mọi điều kiện đang có ở một sheet. */
  const cleared = (target: Sheet): Partial<ReconciliationUiState<Sheet>> => ({
    ...INITIAL_RECONCILIATION_FILTERS,
    // Điều kiện của sheet khác thì giữ.
    ...(!isFill(target) && { verdict: ui.verdict, edited: ui.edited }),
    ...(!input.hasDocumentScope(target) && { documents: ui.documents }),
    views: withView(target, {
      ...(ui.views[target] ?? EMPTY_SHEET_VIEW),
      filters: {},
    }),
  });

  /** Mọi sheet đúng như đang hiện, kèm ô đã điền. */
  const shownSheets = () =>
    sheets.map((s) => {
      const columns = columnsOf(s);
      const sheetRows = shownRows(s.key, columns.all);
      return {
        key: s.key,
        label: s.label,
        columns: columns.visible,
        rows: sheetRows,
        totals: input.totalsOf(s.key, sheetRows, columns.all),
      };
    });
  /** Đủ hàng và cột, theo thứ tự đang xếp; phần đang không hiện thì đánh dấu ẩn. */
  const formulaSheets = (): ReconciliationFormulaSource[] => {
    const specs = input.specsOf();
    return shownSheets().map((shown, i) => {
      const columns = columnsOf(sheets[i]);
      const target = sheets[i].key;
      const shownIds = new Set(shown.rows.map((r) => r.id));
      const everything = rowsOf(
        target,
        columns.all,
        { ...ui, ...cleared(target), ...INITIAL_RECONCILIATION_FILTERS },
        never,
      );
      return {
        ...shown,
        columns: columns.all,
        rows: everything,
        hiddenKeys: columns.hidden.map((c) => c.key),
        hiddenRowIds: new Set(
          everything.filter((r) => !shownIds.has(r.id)).map((r) => r.id),
        ),
        // Hàng của sheet nào đi với cách tính của sheet đó.
        spec: specs[target] as unknown as ReconciliationSheetSpec,
      };
    });
  };
  const selectSheet = (id: string) =>
    setUi({ sheet: id as Sheet, highlight: null });
  const scoped = input.hasDocumentScope(key);
  const hiddenKeys = hidden.map((c) => c.key);

  return {
    sheets,
    sheet: key,
    sheetLabel: sheet.label,
    selectSheet,
    stepSheet: (step: 1 | -1) => {
      const next = sheets[sheets.indexOf(sheet) + step];
      if (next) selectSheet(next.key);
    },
    fillable: isFill(key),
    hasDocumentScope: scoped,
    columns: visible,
    rows,
    gridView,
    totals: input.totalsOf(key, rows, all),
    setGridView: (next: typeof gridView) =>
      setUi({ views: withView(key, next) }),
    /** Giá trị còn lại theo các điều kiện khác, như Excel. */
    getFilterOptions: (column: string) =>
      sheetFilterOptions(
        rowsOf(
          key,
          all,
          {
            ...ui,
            views: withView(key, withSheetFilter(gridView, column, null)),
          },
          never,
        ),
        all.find((c) => c.key === column)!,
        gridView.filters[column]?.values,
      ),
    layout: layout.grid,
    columnsButton: {
      ...layout.button,
      columns: all,
      hiddenKeys,
      filledKeys: isFill(key) ? hiddenKeys.filter(input.isFilledColumn) : [],
    } satisfies ReconciliationColumnsButtonProps,
    ...sheetGuidance(sheets, input.fillSheets, sheet, selectSheet),
    filterBar: {
      columns: all,
      hiddenKeys,
      filters: gridView.filters,
      extras: reconciliationChips({
        fillable: isFill(key),
        scoped,
        ui,
        setUi,
        k,
      }),
      shown: rows.length,
      total: input.countOf(key),
      onRemove: (column: string) =>
        setUi({
          views: withView(key, withSheetFilter(gridView, column, null)),
        }),
      onClear: () => setUi(cleared(key)),
    } satisfies ReconciliationFilterBarProps,
    keepRows: (ids: string[]) =>
      setKept({ filterId, ids: [...new Set([...keptIds, ...ids])] }),
    /** Sang sheet khác tới đúng hàng; chỉ bỏ lọc khi bộ lọc đang giấu hàng đó. */
    goTo: (target: Sheet, rowId: string) => {
      const sheetOf = sheets.find((s) => s.key === target);
      if (!sheetOf) return;
      const found = shownRows(target, columnsOf(sheetOf).all).some(
        (r) => r.id === rowId,
      );
      setUi({
        ...(!found && { ...cleared(target), documents: "year" }),
        sheet: target,
        highlight: rowId,
      });
    },
    formulaSheets,
    download: {
      activeKey: key as string,
      activeLabel: sheet.label,
      rowCount: rows.length,
      columnCount: visible.length,
      getSheets: shownSheets,
      getFormulaSheets: formulaSheets,
    },
  };
}
