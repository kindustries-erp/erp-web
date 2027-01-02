import {
  evaluateWorkbook,
  formatCellAddress,
  type CellRawData,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import type {
  ReconciliationFormulaLabels,
  ReconciliationFormulaSource,
} from "../types/reconciliationFormula.types";
import type { SheetGridFlow, SheetGridValue } from "../types/sheetGrid.types";
import {
  MissingFormulaRef,
  createFormulaRefs,
  layoutFormulaSheet,
  type FormulaSheetLayout,
} from "./reconciliationFormulaLayout.rule";
import {
  FLOW_TEXT,
  applyColumnFilters,
  toFormulaSheet,
} from "./reconciliationFormulaSheet.rule";
import { numberStyleOf, toWorkbookCell } from "./reconciliationWorkbook.rule";

/** Không tô nền: màu nền cố định làm mất chữ ở giao diện tối. */
const TOTAL_STYLE = { bold: true };
const TOLERANCE = 0.005;

/** Ô có công thức và số mà trang đang hiện, để so lại. */
interface Check {
  sheetId: string;
  addr: string;
  expected: SheetGridValue;
  fallback: CellRawData;
}

const isSame = (value: unknown, expected: SheetGridValue) =>
  typeof expected === "number"
    ? Math.abs(Number(value ?? 0) - expected) <= TOLERANCE
    : String(value ?? "") === String(expected ?? "");

const formulaOr = (build: () => string | null): string | null => {
  try {
    return build();
  } catch (error) {
    if (error instanceof MissingFormulaRef) return null;
    throw error;
  }
};

function fillRows(
  layout: FormulaSheetLayout,
  layouts: Map<string, FormulaSheetLayout>,
  cells: SpreadsheetSheet["cells"],
  checks: Check[],
) {
  const { source, columns, firstRow, sheetId } = layout;
  source.rows.forEach((row, r) => {
    const at = firstRow + r;
    const refs = createFormulaRefs(layout, layouts, at);
    columns.forEach((column, c) => {
      const addr = formatCellAddress(at, c);
      const expected = column.value(row);
      const fixed = toWorkbookCell(expected, column);
      const formula = column.formula;
      // Ô trang để trống (hàng sau của cùng một khoản) thì bảng tính cũng để trống.
      const raw =
        formula && (fixed || column.live)
          ? formulaOr(() => formula(refs, row))
          : null;
      if (raw === null) {
        if (fixed) cells[addr] = fixed;
        return;
      }
      cells[addr] = { raw: `=${raw}`, style: numberStyleOf(column) };
      if (!column.live)
        checks.push({ sheetId, addr, expected, fallback: fixed! });
    });
  });
}

/** Hàng tổng bằng công thức: lọc hoặc ẩn hàng thì tổng đổi theo. */
function fillTotals(
  layout: FormulaSheetLayout,
  labels: ReconciliationFormulaLabels,
  cells: SpreadsheetSheet["cells"],
  checks: Check[],
) {
  const { source, columns, sheetId, refs } = layout;
  const { spec, totals = [] } = source;
  const shown = totals[0];
  const labelAt = Math.max(
    0,
    columns.findIndex((c) => !c.sum && !c.hidden),
  );
  const rows: { label: string; flow?: SheetGridFlow }[] = spec?.flow
    ? [
        { label: labels.totalIn, flow: "in" },
        { label: labels.totalOut, flow: "out" },
      ]
    : [{ label: labels.total }];
  rows.forEach(({ label, flow }, r) => {
    columns.forEach((column, c) => {
      const cell: CellRawData = {
        raw: c === labelAt ? label : "",
        style: TOTAL_STYLE,
      };
      const addr = formatCellAddress(r, c);
      cells[addr] = cell;
      const mine = !flow || !column.flow || column.flow === flow;
      if (!column.sum || !mine || !source.rows.length) return;
      const own = refs.range(column.key);
      const visible = () => `${refs.range(layout.shownKey)},1`;
      const { countWhen } = spec ?? {};
      cell.raw = flow
        ? `=SUMIFS(${own},${refs.range(layout.flowKey)},"${FLOW_TEXT[flow]}",${visible()})`
        : countWhen
          ? `=SUMIFS(${own},${refs.range(countWhen.key)},"${countWhen.criteria}",${visible()})`
          : `=SUBTOTAL(109,${own})`;
      cell.style = { ...TOTAL_STYLE, ...numberStyleOf(column) };
      const total = shown?.cells[column.key];
      const expected = typeof total === "object" && flow ? total[flow] : total;
      // Cột có dấu: trang hiện số ròng, hai hàng ở đây tách ra nên không so.
      if (typeof expected !== "number" || column.signed) return;
      checks.push({
        sheetId,
        addr,
        expected,
        fallback: { raw: String(expected), style: cell.style },
      });
    });
  });
}

/** Nhiều ô lệch hơn mức này thì không thử lại từng ô. */
const MAX_RETRY = 200;

/**
 * Ô ra số khác trang thì giữ số của trang và ghi chú lại. Một ô lệch kéo theo ô cộng nó cũng lệch: ô nào tính lại từ số
 * của trang mà đúng thì lấy lại công thức. Trả số ô phải giữ số.
 */
function settle(sheets: SpreadsheetSheet[], checks: Check[], note: string) {
  const cellsOf = new Map(sheets.map((s) => [s.id, s.cells]));
  const failing = (list: Check[]) => {
    const values = evaluateWorkbook(sheets);
    return list.filter(({ sheetId, addr, expected }) => {
      const cell = values[sheetId][addr];
      return Boolean(cell?.error) || !isSame(cell?.value, expected);
    });
  };
  const wrong = failing(checks).map((check) => ({
    check,
    formula: cellsOf.get(check.sheetId)![check.addr],
  }));
  const hold = ({ sheetId, addr, fallback }: Check) => {
    cellsOf.get(sheetId)![addr] = { ...fallback, note };
  };
  wrong.forEach(({ check }) => hold(check));
  if (wrong.length > MAX_RETRY) return wrong.length;
  return wrong.filter(({ check, formula }) => {
    cellsOf.get(check.sheetId)![check.addr] = formula;
    const bad = failing([check]).length > 0;
    if (bad) hold(check);
    return bad;
  }).length;
}

/**
 * Các sheet đối soát thành bảng tính có công thức: hàng tổng ở trên, đủ hàng và cột (phần đang không hiện thì ẩn).
 * Công thức được tính lại ngay và so với trang; `mismatches` là số ô phải giữ số.
 */
export function buildFormulaWorkbook(
  sources: ReconciliationFormulaSource[],
  labels: ReconciliationFormulaLabels,
): { sheets: SpreadsheetSheet[]; mismatches: number } {
  const layouts = new Map<string, FormulaSheetLayout>();
  for (const source of sources) {
    layouts.set(source.key, layoutFormulaSheet(source, labels, FLOW_TEXT));
  }
  for (const layout of layouts.values()) {
    layout.refs = createFormulaRefs(layout, layouts, layout.firstRow);
  }
  const checks: Check[] = [];
  const sheets = [...layouts.values()].map((layout) => {
    const cells: SpreadsheetSheet["cells"] = {};
    fillTotals(layout, labels, cells, checks);
    fillRows(layout, layouts, cells, checks);
    return toFormulaSheet(layout, cells);
  });
  const mismatches = settle(sheets, checks, labels.mismatch);
  return {
    sheets: applyColumnFilters(sheets, [...layouts.values()]),
    mismatches,
  };
}
