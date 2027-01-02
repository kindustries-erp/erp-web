import { formatCellAddress } from "@/v2/core/spreadsheet-core";
import type {
  ReconciliationFormulaLabels,
  ReconciliationFormulaRefs,
  ReconciliationFormulaSource,
  ReconciliationSheetSpec,
} from "../types/reconciliationFormula.types";
import type {
  SheetGridColumn,
  SheetGridFlow,
  SheetGridRow,
  SheetGridValue,
} from "../types/sheetGrid.types";

/** Công thức trỏ tới cột, hàng hoặc sheet không có trong bảng tính. */
export class MissingFormulaRef extends Error {}

const FLOW_KEY = "__flow";
const SHOWN_KEY = "__shown";
const HELPER_WIDTH = 130;

export interface FormulaColumn extends SheetGridColumn {
  hidden: boolean;
  value: (row: SheetGridRow) => SheetGridValue;
  formula?: ReconciliationSheetSpec["formulas"][string];
  /** Cột phụ luôn là công thức, trang không có số để so. */
  live?: boolean;
}

/** Vị trí của mọi cột, hàng của một sheet trong bảng tính (đánh số từ 0). */
export interface FormulaSheetLayout {
  source: ReconciliationFormulaSource;
  sheetId: string;
  columns: FormulaColumn[];
  columnAt: Map<string, number>;
  rowAt: Map<string, number>;
  headerRow: number;
  firstRow: number;
  flowKey: string;
  shownKey: string;
  refs: ReconciliationFormulaRefs;
}

const helper = (
  column: Pick<FormulaColumn, "key" | "header" | "value"> &
    Partial<FormulaColumn>,
): FormulaColumn => ({
  format: "text",
  width: HELPER_WIDTH,
  hidden: true,
  ...column,
});

/** Cột phụ cho hàng tổng: hàng là thu hay chi, và hàng có đang hiện không. */
function totalHelpers(
  spec: ReconciliationSheetSpec | undefined,
  labels: ReconciliationFormulaLabels,
  flowText: Record<SheetGridFlow, string>,
): FormulaColumn[] {
  const anchor = spec?.flow ? FLOW_KEY : spec?.countWhen?.key;
  if (!anchor) return [];
  const shown = helper({
    key: SHOWN_KEY,
    header: labels.shown,
    format: "int",
    value: () => null,
    live: true,
    formula: (refs) => `SUBTOTAL(103,${refs.cell(anchor)})`,
  });
  const { flow } = spec!;
  if (!flow) return [shown];
  const { formula } = flow;
  return [
    helper({
      key: FLOW_KEY,
      header: labels.flow,
      value: (row) => {
        const own = flow.of(row);
        return own ? flowText[own] : null;
      },
      formula: formula && ((refs) => formula(refs)),
    }),
    shown,
  ];
}

export function layoutFormulaSheet(
  source: ReconciliationFormulaSource,
  labels: ReconciliationFormulaLabels,
  flowText: Record<SheetGridFlow, string>,
): FormulaSheetLayout {
  const { spec, hiddenKeys } = source;
  const columns: FormulaColumn[] = [
    ...source.columns.map((c) => ({
      ...c,
      hidden: hiddenKeys.includes(c.key),
      value: (row: SheetGridRow) => row.cells[c.key] ?? null,
      formula: spec?.formulas[c.key],
    })),
    ...(spec?.helpers ?? []).map((c) =>
      helper({ ...c, formula: spec?.formulas[c.key] }),
    ),
    ...totalHelpers(spec, labels, flowText),
  ];
  const headerRow = spec?.flow ? 2 : 1;
  return {
    source,
    sheetId: `recon-${source.key}`,
    columns,
    columnAt: new Map(columns.map((c, i) => [c.key, i])),
    rowAt: new Map(source.rows.map((r, i) => [r.id, headerRow + 1 + i])),
    headerRow,
    firstRow: headerRow + 1,
    flowKey: FLOW_KEY,
    shownKey: SHOWN_KEY,
    // Dựng sau khi có vị trí của mọi sheet.
    refs: undefined as unknown as ReconciliationFormulaRefs,
  };
}

const found = <T>(value: T | undefined): T => {
  if (value === undefined) throw new MissingFormulaRef();
  return value;
};

export function createFormulaRefs(
  layout: FormulaSheetLayout,
  layouts: ReadonlyMap<string, FormulaSheetLayout>,
  row: number,
): ReconciliationFormulaRefs {
  const col = (key: string) => found(layout.columnAt.get(key));
  return {
    cell: (key) => formatCellAddress(row, col(key)),
    sum: (key, rowIds) => {
      const c = col(key);
      const rows = rowIds
        .map((id) => found(layout.rowAt.get(id)))
        .sort((a, b) => a - b);
      if (!rows.length) return "0";
      const at = (r: number) => formatCellAddress(r, c);
      if (rows.length === 1) return at(rows[0]);
      const last = rows[rows.length - 1];
      return last - rows[0] === rows.length - 1
        ? `SUM(${at(rows[0])}:${at(last)})`
        : `SUM(${rows.map(at).join(",")})`;
    },
    range: (key, sheet) => {
      const target = sheet ? found(layouts.get(sheet)) : layout;
      const c = found(target.columnAt.get(key));
      const last = target.firstRow + Math.max(1, target.source.rows.length) - 1;
      const address = [target.firstRow, last]
        .map((r) => formatCellAddress(r, c, true, true))
        .join(":");
      return target === layout
        ? address
        : `'${target.source.label.replace(/'/g, "''")}'!${address}`;
    },
  };
}
