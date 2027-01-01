import * as React from "react";
import {
  EMPTY_SHEET_VIEW,
  sheetFilterOptions,
  withSheetFilter,
  type ReconciliationColumnsButtonProps,
  type ReconciliationFilterBarProps,
  type SheetGridColumn,
} from "@/v2/core/reconciliation";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";
import {
  GARAGE_RECON_MEMO_KEY,
  type GarageReconComputed,
  type GarageReconDraftRow,
  type GarageReconSheetKey,
  type GarageReconWebView,
} from "../../domain/garageReconWeb.type";
import { hasFills } from "../../domain/garageReconWebDraft.rule";
import { splitFlowCells } from "../../domain/garageReconWebFlow.rule";
import {
  hasDocumentScope,
  scopeDocuments,
  sheetTotals,
  shownRecords,
  visibleSheets,
} from "../../domain/garageReconWebSheet.rule";
import { garageReconChips } from "./garageReconChips";
import { useGarageReconColumns } from "./useGarageReconColumns";

interface Input {
  view: GarageReconWebView;
  computed: GarageReconComputed;
  draft: GarageReconDraftRow[];
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Sheet đang xem: cột hiện, hàng sau khi lọc, hàng tổng, các điều kiện đang lọc. */
export function useGarageReconSheetView(input: Input) {
  const { view, ui, setUi, k } = input;
  const { columnsOf, actionsOf } = useGarageReconColumns(k);
  const shown = React.useMemo(
    () => splitFlowCells(input.computed),
    [input.computed],
  );
  const sheets = visibleSheets(view);
  const sheet = sheets.find((s) => s.key === ui.sheet) ?? sheets[0];
  const { key } = sheet;
  const fills = new Set(input.draft.filter(hasFills).map((d) => d.id));

  // Hàng vừa điền ở lại dù không còn khớp bộ lọc; đổi bộ lọc thì bỏ.
  const filterId = JSON.stringify([
    ui.query,
    ui.verdict,
    ui.edited,
    ui.views.work?.filters ?? {},
  ]);
  // Hết hàng đã sửa (vừa bỏ, hoặc vừa ghi xong) thì bỏ lọc, để không còn bảng trống.
  const stale = ui.edited && fills.size === 0;
  React.useEffect(() => {
    if (stale) setUi({ edited: false });
  }, [stale, setUi]);
  const [kept, setKept] = React.useState({ filterId, ids: [] as string[] });
  const keptIds = new Set(kept.filterId === filterId ? kept.ids : []);

  const rowsOf = (
    target: GarageReconSheetKey,
    columns: SheetGridColumn[],
    state: GarageReconUiState = ui,
    keep = true,
  ) =>
    shownRecords(
      target,
      scopeDocuments(view, target, shown[target] ?? [], state.documents),
      columns,
      state,
      (id) => fills.has(id),
      (id) => keep && target === "work" && keptIds.has(id),
    );

  const { all, visible, hidden } = columnsOf(sheet);
  const layout = actionsOf(sheet);
  const gridView = ui.views[key] ?? EMPTY_SHEET_VIEW;
  const rows = rowsOf(key, all);
  const withView = (target: GarageReconSheetKey, next: typeof gridView) => ({
    ...ui.views,
    [target]: next,
  });
  const withoutFilters = (target: GarageReconSheetKey) =>
    withView(target, {
      ...(ui.views[target] ?? EMPTY_SHEET_VIEW),
      filters: {},
    });

  const scoped = hasDocumentScope(view, key);
  const extras = garageReconChips({ sheet: key, scoped, ui, setUi, k });

  /** Mọi sheet đúng như đang hiện, kèm ô đã điền. */
  const shownSheets = () =>
    sheets.map((s) => {
      const columns = columnsOf(s);
      const shownRows = rowsOf(s.key, columns.all);
      return {
        key: s.key,
        label: s.label,
        columns: columns.visible,
        rows: shownRows,
        totals: sheetTotals(s.key, shownRows, columns.all, k("page.total")),
      };
    });

  const selectSheet = (id: string) =>
    setUi({ sheet: id as GarageReconSheetKey, highlight: null });

  return {
    sheets,
    sheet: key,
    selectSheet,
    stepSheet: (step: 1 | -1) => {
      const next = sheets[sheets.indexOf(sheet) + step];
      if (next) selectSheet(next.key);
    },
    hasDocumentScope: scoped,
    editedRowIds: fills,
    columns: visible,
    rows,
    gridView,
    totals: sheetTotals(key, rows, all, k("page.total")),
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
          false,
        ),
        all.find((c) => c.key === column)!,
        gridView.filters[column]?.values,
      ),
    layout: layout.grid,
    columnsButton: {
      ...layout.button,
      columns: all,
      hiddenKeys: hidden.map((c) => c.key),
      filledKeys:
        key === "work"
          ? hidden
              .map((c) => c.key)
              .filter(
                (c) =>
                  c !== GARAGE_RECON_MEMO_KEY &&
                  input.draft.some((d) => c in d.cells),
              )
          : [],
    } satisfies ReconciliationColumnsButtonProps,
    filterBar: {
      columns: all,
      hiddenKeys: hidden.map((c) => c.key),
      filters: gridView.filters,
      extras,
      shown: rows.length,
      total: shown[key]?.length ?? 0,
      onRemove: (column: string) =>
        setUi({
          views: withView(key, withSheetFilter(gridView, column, null)),
        }),
      onClear: () =>
        setUi({
          query: "",
          ...(key === "work" && { verdict: "all", edited: false }),
          ...(scoped && { documents: "year" }),
          views: withoutFilters(key),
        }),
    } satisfies ReconciliationFilterBarProps,
    keepRows: (ids: string[]) =>
      setKept({ filterId, ids: [...new Set([...keptIds, ...ids])] }),
    /** Sang sheet khác tới đúng hàng; chỉ bỏ lọc khi bộ lọc đang giấu hàng đó. */
    goTo: (target: GarageReconSheetKey, rowId: string) => {
      const sheetOf = sheets.find((s) => s.key === target);
      if (!sheetOf) return;
      const found = rowsOf(target, columnsOf(sheetOf).all).some(
        (r) => r.id === rowId,
      );
      setUi({
        sheet: target,
        highlight: rowId,
        ...(!found && {
          query: "",
          documents: "year",
          ...(target === "work" && { verdict: "all", edited: false }),
          views: withoutFilters(target),
        }),
      });
    },
    sheetLabel: sheet.label,
    shownSheets,
    download: {
      activeKey: key,
      activeLabel: sheet.label,
      rowCount: rows.length,
      columnCount: visible.length,
      getSheets: shownSheets,
    },
  };
}
