import { SpreadsheetPivotAggregate as Aggregate } from "../../domain/enums/pivot.enum";
import type { SpreadsheetPivotValueField } from "../../domain/types/pivot.types";
import type { EvaluatedCell } from "../../domain/types/spreadsheet.types";
import {
  comparePivotKeys,
  pivotPathKey,
  type PivotKey,
} from "./pivot-key.helper";
import {
  recordPath,
  type PivotRecord,
  type ResolvedPivotFields,
} from "./pivot-source";

/** Số liệu cộng dồn của một ô pivot; `add` bỏ qua ô trống, ô lỗi và (trừ khi đếm) ô chữ. */
export class PivotAccumulator {
  private sum = 0;
  private numbers = 0;
  private filled = 0;
  private max = -Infinity;
  private min = Infinity;
  private distinct = new Set<string>();

  add(cell: EvaluatedCell | undefined) {
    if (!cell || cell.error || cell.value === null || cell.value === "") return;
    this.filled += 1;
    this.distinct.add(String(cell.value).toLowerCase());
    if (typeof cell.value !== "number") return;
    this.numbers += 1;
    this.sum += cell.value;
    this.max = Math.max(this.max, cell.value);
    this.min = Math.min(this.min, cell.value);
  }

  /** null: không có gì để tính, ô để trống. */
  result(aggregate: Aggregate): number | null {
    if (aggregate === Aggregate.COUNT) return this.filled || null;
    if (aggregate === Aggregate.COUNT_DISTINCT)
      return this.distinct.size || null;
    if (!this.numbers) return null;
    const value = {
      [Aggregate.SUM]: this.sum,
      [Aggregate.AVERAGE]: this.sum / this.numbers,
      [Aggregate.MAX]: this.max,
      [Aggregate.MIN]: this.min,
    }[aggregate];
    // Bỏ nhiễu dấu phẩy động (0,1 + 0,2).
    return Number(value.toPrecision(15));
  }
}

/** Một nhóm dòng; nút gốc là toàn bộ dữ liệu. */
export interface PivotNode {
  key: PivotKey;
  children: Map<string, PivotNode>;
  /** Khóa cột → mỗi trường giá trị một bộ cộng dồn. `ALL_COLUMNS` là tổng ngang. */
  cells: Map<string, PivotAccumulator[]>;
}

export const ALL_COLUMNS = "*";

export interface PivotColumn {
  id: string;
  path: PivotKey[];
}

export interface PivotAggregation {
  root: PivotNode;
  columns: PivotColumn[];
  /** Ô có nội dung trong cột cần số mà không cộng được. */
  skipped: { errors: number; texts: number };
}

const newNode = (key: PivotKey): PivotNode => ({
  key,
  children: new Map(),
  cells: new Map(),
});

const COUNTS = new Set([Aggregate.COUNT, Aggregate.COUNT_DISTINCT]);

function countSkipped(
  records: PivotRecord[],
  values: SpreadsheetPivotValueField[],
) {
  const skipped = { errors: 0, texts: 0 };
  const numeric = new Map(values.map((v) => [v.col, false]));
  for (const v of values)
    if (!COUNTS.has(v.aggregate)) numeric.set(v.col, true);
  for (const [col, needsNumber] of numeric) {
    for (const record of records) {
      const cell = record.cell(col);
      if (!cell || cell.value === null || cell.value === "") continue;
      if (cell.error) skipped.errors += 1;
      else if (needsNumber && typeof cell.value !== "number")
        skipped.texts += 1;
    }
  }
  return skipped;
}

export function aggregatePivot(
  records: PivotRecord[],
  { rows, cols, values }: ResolvedPivotFields,
): PivotAggregation {
  const root = newNode({ key: "", label: "", order: null, isNumber: false });
  const columns = new Map<string, PivotColumn>();

  for (const record of records) {
    const colPath = recordPath(record, cols);
    const colId = pivotPathKey(colPath.map((k) => k.key));
    if (cols.length && !columns.has(colId))
      columns.set(colId, { id: colId, path: colPath });
    const cells = values.map((v) => record.cell(v.col));
    const add = (node: PivotNode) => {
      for (const id of cols.length ? [colId, ALL_COLUMNS] : [ALL_COLUMNS]) {
        let accs = node.cells.get(id);
        if (!accs) {
          accs = values.map(() => new PivotAccumulator());
          node.cells.set(id, accs);
        }
        accs.forEach((acc, i) => acc.add(cells[i]));
      }
    };
    let node = root;
    add(node);
    for (const key of recordPath(record, rows)) {
      let child = node.children.get(key.key);
      if (!child) {
        child = newNode(key);
        node.children.set(key.key, child);
      }
      node = child;
      add(node);
    }
  }

  return {
    root,
    columns: [...columns.values()].sort((a, b) => {
      for (let i = 0; i < a.path.length; i += 1) {
        const diff = comparePivotKeys(a.path[i], b.path[i]);
        if (diff) return diff;
      }
      return 0;
    }),
    skipped: countSkipped(records, values),
  };
}
