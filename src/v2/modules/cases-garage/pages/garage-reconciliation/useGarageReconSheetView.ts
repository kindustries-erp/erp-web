import * as React from "react";
import {
  EMPTY_SHEET_VIEW,
  sheetFilterOptions,
  withSheetFilter,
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
  sheetTotals,
  shownRecords,
  visibleSheets,
} from "../../domain/garageReconWebSheet.rule";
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
  const { columnsOf, hide, show } = useGarageReconColumns(k);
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
    ui.views.work?.filters ?? {},
  ]);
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
      shown[target] ?? [],
      columns,
      state,
      (id) => fills.has(id),
      (id) => keep && target === "work" && keptIds.has(id),
    );

  const { all, visible, hidden } = columnsOf(sheet);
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

  const extras: ReconciliationFilterBarProps["extras"] = [];
  if (ui.query.trim()) {
    extras.push({
      id: "query",
      label: k("page.queryChip"),
      summary: `"${ui.query.trim()}"`,
      onRemove: () => setUi({ query: "" }),
    });
  }
  if (key === "work" && ui.verdict !== "all") {
    extras.push({
      id: "verdict",
      label: k("page.verdictChip"),
      summary: k(`page.verdicts.${ui.verdict}`),
      onRemove: () => setUi({ verdict: "all" }),
    });
  }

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

  return {
    sheets,
    sheet: key,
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
    hideColumns: (keys: string[]) => hide(key, keys),
    hidden: {
      columns: hidden,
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
      onShow: (keys?: string[]) => show(key, keys),
    },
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
          ...(key === "work" && { verdict: "all" }),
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
          ...(target === "work" && { verdict: "all" }),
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
