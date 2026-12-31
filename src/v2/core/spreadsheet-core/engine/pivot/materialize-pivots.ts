import type {
  SpreadsheetPivot,
  SpreadsheetPivotLabels,
} from "../../domain/types/pivot.types";
import type {
  CellRawData,
  SpreadsheetSheet,
} from "../../domain/types/spreadsheet.types";
import { formatCellAddress } from "../cell-address";
import { evaluateWorkbook } from "../workbook-evaluator";
import {
  buildPivot,
  emptyPivotResult,
  PivotIssueCode,
  pivotSheetWithCells,
  type PivotResult,
} from "./pivot-build";
import type { EvalMap } from "./pivot-source";

export interface MaterializedWorkbook {
  /** Danh sách sheet với ô pivot đã dựng: dùng để vẽ, lưu và xuất. */
  sheets: SpreadsheetSheet[];
  evaluated: Record<string, EvalMap>;
  pivots: Record<string, PivotResult>;
}

type Cells = Record<string, CellRawData>;

const formulasOf = new WeakMap<Cells, string[]>();
function sheetFormulas(cells: Cells): string[] {
  let list = formulasOf.get(cells);
  if (!list) {
    list = [];
    for (const addr in cells)
      if (cells[addr].raw.startsWith("=")) list.push(cells[addr].raw);
    formulasOf.set(cells, list);
  }
  return list;
}

interface CachedPivot {
  cells: Cells;
  rowCount: number;
  labels: SpreadsheetPivotLabels;
  result: PivotResult;
}
const builtPivots = new WeakMap<SpreadsheetPivot, CachedPivot>();
const builtSheets = new WeakMap<
  SpreadsheetSheet,
  { result: PivotResult; sheet: SpreadsheetSheet }
>();

/** Nguồn không có công thức và không đổi thì dùng lại kết quả cũ (sửa sheet khác không tính lại pivot). */
function buildCached(
  pivot: SpreadsheetPivot,
  source: SpreadsheetSheet,
  evalMap: EvalMap,
  labels: SpreadsheetPivotLabels,
): PivotResult {
  const cached = builtPivots.get(pivot);
  const { cells, rowCount } = source;
  if (
    cached?.cells === cells &&
    cached.rowCount === rowCount &&
    cached.labels === labels &&
    !sheetFormulas(cells).length
  )
    return cached.result;
  const result = buildPivot(pivot, source, evalMap, labels);
  builtPivots.set(pivot, { cells, rowCount, labels, result });
  return result;
}

function withCells(sheet: SpreadsheetSheet, result: PivotResult) {
  const cached = builtSheets.get(sheet);
  if (cached?.result === result) return cached.sheet;
  const built = pivotSheetWithCells(sheet, result.layout);
  builtSheets.set(sheet, { result, sheet: built });
  return built;
}

/** Số liệu nguồn có đổi sau khi pivot được dựng không: nếu có thì nguồn đang lấy số từ chính pivot. */
function sourceChanged(
  result: PivotResult,
  before: EvalMap,
  after: EvalMap,
): boolean {
  const range = result.source?.range;
  if (!range) return false;
  for (let row = range.minRow; row <= range.maxRow; row += 1)
    for (let col = range.minCol; col <= range.maxCol; col += 1) {
      const addr = formatCellAddress(row, col);
      if (before[addr]?.value !== after[addr]?.value) return true;
    }
  return false;
}

/**
 * Tính công thức, dựng ô cho các sheet pivot, rồi tính các công thức trỏ vào pivot.
 * Không có sheet pivot thì đi đúng đường cũ.
 */
export function materializePivots(
  sheets: SpreadsheetSheet[],
  labels: SpreadsheetPivotLabels,
): MaterializedWorkbook {
  if (!sheets.some((s) => s.pivot))
    return { sheets, evaluated: evaluateWorkbook(sheets), pivots: {} };

  const bare = sheets.map((s) => (s.pivot ? { ...s, cells: {} } : s));
  const first = evaluateWorkbook(bare);
  const pivots: Record<string, PivotResult> = {};
  for (const sheet of sheets) {
    if (!sheet.pivot) continue;
    const source = sheets.find(
      (s) => s.id === sheet.pivot?.sourceSheetId && !s.pivot,
    );
    pivots[sheet.id] = source
      ? buildCached(sheet.pivot, source, first[source.id], labels)
      : emptyPivotResult(PivotIssueCode.SOURCE_MISSING);
  }
  const render = () =>
    sheets.map((s) => (s.pivot ? withCells(s, pivots[s.id]) : s));

  let built = render();
  const names = sheets.filter((s) => s.pivot).map((s) => s.name.toLowerCase());
  const usesPivot = sheets.some(
    (s) =>
      !s.pivot &&
      sheetFormulas(s.cells).some((raw) => {
        const text = raw.toLowerCase();
        return names.some((name) => text.includes(name));
      }),
  );
  if (!usesPivot) {
    const own = evaluateWorkbook(built.filter((s) => s.pivot));
    return { sheets: built, evaluated: { ...first, ...own }, pivots };
  }

  let evaluated = evaluateWorkbook(built);
  const circular = sheets.filter(
    (s) =>
      s.pivot &&
      pivots[s.id].layout &&
      sourceChanged(
        pivots[s.id],
        first[s.pivot.sourceSheetId],
        evaluated[s.pivot.sourceSheetId],
      ),
  );
  if (circular.length) {
    for (const s of circular)
      pivots[s.id] = {
        ...pivots[s.id],
        layout: null,
        issue: { code: PivotIssueCode.CIRCULAR },
      };
    built = render();
    evaluated = evaluateWorkbook(built);
  }
  return { sheets: built, evaluated, pivots };
}
