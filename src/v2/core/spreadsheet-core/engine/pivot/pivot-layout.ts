import {
  SpreadsheetPivotAggregate as Aggregate,
  SpreadsheetPivotShowAs as ShowAs,
  SpreadsheetPivotSort as Sort,
} from "../../domain/enums/pivot.enum";
import {
  SpreadsheetCellAlign,
  SpreadsheetCellFormat,
} from "../../domain/enums/spreadsheet.enum";
import type {
  SpreadsheetPivot,
  SpreadsheetPivotLabels,
  SpreadsheetPivotValueField,
} from "../../domain/types/pivot.types";
import type {
  CellRawData,
  CellStyle,
} from "../../domain/types/spreadsheet.types";
import {
  ALL_COLUMNS,
  type PivotAggregation,
  type PivotNode,
} from "./pivot-aggregate";
import {
  comparePivotKeys,
  pivotPathKey,
  type PivotKey,
} from "./pivot-key.helper";
import type { ResolvedPivotFields } from "./pivot-source";

/** Dòng kết quả ứng với nhóm nào, để thu gọn và xem dòng gốc. */
export interface PivotRowMeta {
  /** Khóa nhóm từ ngoài vào trong; rỗng là tổng cộng. */
  path: string[];
  /** Cột chứa nút thu gọn, và nhóm đó đang thu gọn hay không. */
  toggles: { col: number; id: string; collapsed: boolean }[];
}

export interface PivotColumnMeta {
  /** Khóa cột; null là cột tổng cộng (hoặc pivot không có trường Cột). */
  path: string[] | null;
}

export interface PivotLayout {
  cells: CellRawData[][];
  headerRows: number;
  labelCols: number;
  rows: (PivotRowMeta | null)[];
  columns: PivotColumnMeta[];
}

const HEADER: CellStyle = { bold: true, bg: "var(--muted)" };
const TOTAL: CellStyle = { bold: true, bg: "var(--muted)" };
const BOLD: CellStyle = { bold: true };

/** Chữ bắt đầu bằng `=` hoặc `'` thì thêm `'` để không bị hiểu là công thức. */
const textCell = (text: string, style?: CellStyle): CellRawData => ({
  raw: /^[=']/.test(text) ? `'${text}` : text,
  ...(style ? { style } : {}),
});

export function buildPivotLayout(params: {
  aggregation: PivotAggregation;
  fields: ResolvedPivotFields;
  pivot: Pick<SpreadsheetPivot, "options" | "collapsed">;
  labels: SpreadsheetPivotLabels;
  /** Định dạng số của từng trường giá trị, lấy từ cột nguồn. */
  valueStyles: CellStyle[];
}): PivotLayout {
  const { aggregation, fields, pivot, labels, valueStyles } = params;
  const { rows: rowFields, cols: colFields, values } = fields;
  const { root } = aggregation;
  const { options } = pivot;
  const collapsed = new Set(pivot.collapsed ?? []);
  const labelCols = Math.max(1, rowFields.length);
  const labelOf = (key: PivotKey) =>
    key.key === "" ? labels.blank : key.label;
  const keyCell = (key: PivotKey, style?: CellStyle): CellRawData =>
    key.isNumber
      ? {
          raw: key.label,
          style: { ...style, align: SpreadsheetCellAlign.LEFT },
        }
      : textCell(labelOf(key), {
          ...style,
          align: SpreadsheetCellAlign.LEFT,
        });

  const showTotalCol = colFields.length > 0 && options.grandTotal;
  const columnIds = colFields.length
    ? [
        ...aggregation.columns.map((c) => c.id),
        ...(showTotalCol ? [ALL_COLUMNS] : []),
      ]
    : [ALL_COLUMNS];

  const valueAt = (node: PivotNode, colId: string, i: number) => {
    const read = (n: PivotNode, id: string) =>
      n.cells.get(id)?.[i].result(values[i].aggregate) ?? null;
    const value = read(node, colId);
    if (value === null || options.showAs === ShowAs.VALUE) return value;
    const base = {
      [ShowAs.PERCENT_TOTAL]: () => read(root, ALL_COLUMNS),
      [ShowAs.PERCENT_ROW]: () => read(node, ALL_COLUMNS),
      [ShowAs.PERCENT_COLUMN]: () => read(root, colId),
    }[options.showAs]();
    return base ? Number((value / base).toPrecision(15)) : null;
  };

  const valueCells = (node: PivotNode, style?: CellStyle): CellRawData[] =>
    columnIds.flatMap((colId) =>
      values.map((_, i) => {
        const value = valueAt(node, colId, i);
        return {
          raw: value === null ? "" : String(value),
          style: { ...valueStyles[i], ...style },
        };
      }),
    );

  // ---- Tiêu đề ----
  const cells: CellRawData[][] = [];
  const rowsMeta: (PivotRowMeta | null)[] = [];
  const valueName = (v: SpreadsheetPivotValueField) =>
    `${labels.aggregates[v.aggregate]} ${v.title}`;
  const centered = { ...HEADER, align: SpreadsheetCellAlign.RIGHT };
  const perColumn = (make: (id: string, index: number) => string) =>
    columnIds.flatMap((id, index) =>
      values.length
        ? values.map((_, i) => textCell(i ? "" : make(id, index), centered))
        : [textCell(make(id, index), centered)],
    );
  const blanks = () =>
    Array.from({ length: labelCols }, () => textCell("", HEADER));

  colFields.forEach((field, depth) => {
    const left = blanks();
    left[labelCols - 1] = textCell(field.title, HEADER);
    cells.push([
      ...left,
      ...perColumn((id, index) => {
        if (id === ALL_COLUMNS) return depth ? "" : labels.total;
        const { path } = aggregation.columns[index];
        const before = aggregation.columns[index - 1]?.path;
        const same =
          depth < colFields.length - 1 &&
          before?.slice(0, depth + 1).every((k, d) => k.key === path[d].key);
        return same ? "" : labelOf(path[depth]);
      }),
    ]);
  });
  if (values.length > 1 || !colFields.length)
    cells.push([
      ...blanks(),
      ...columnIds.flatMap(() =>
        values.map((v) => textCell(valueName(v), centered)),
      ),
    ]);
  const lastHeader = cells[cells.length - 1];
  if (rowFields.length)
    rowFields.forEach((f, i) => {
      lastHeader[i] = textCell(f.title, HEADER);
    });
  const headerRows = cells.length;
  cells.forEach(() => rowsMeta.push(null));

  // ---- Các dòng nhóm ----
  const sortNodes = (nodes: PivotNode[]) => {
    const byLabel = (a: PivotNode, b: PivotNode) =>
      comparePivotKeys(a.key, b.key);
    if (
      options.sort === Sort.LABEL_ASC ||
      (!values.length && options.sort !== Sort.LABEL_DESC)
    )
      return nodes.sort(byLabel);
    if (options.sort === Sort.LABEL_DESC)
      return nodes.sort((a, b) => byLabel(b, a));
    const total = (n: PivotNode) =>
      n.cells.get(ALL_COLUMNS)?.[0].result(values[0].aggregate) ?? null;
    const dir = options.sort === Sort.VALUE_ASC ? 1 : -1;
    return nodes.sort((a, b) => {
      const x = total(a);
      const y = total(b);
      if (x === null || y === null)
        return x === y ? byLabel(a, b) : x === null ? 1 : -1;
      return (x - y) * dir || byLabel(a, b);
    });
  };

  const walk = (
    node: PivotNode,
    depth: number,
    path: string[],
    /** Nhãn của nhóm ngoài, chỉ ghi ở dòng đầu tiên của nhóm đó. */
    lead: { cells: CellRawData[]; toggles: PivotRowMeta["toggles"] },
  ) => {
    let pending = lead;
    for (const child of sortNodes([...node.children.values()])) {
      const childPath = [...path, child.key.key];
      const isLeaf = depth === rowFields.length - 1;
      const id = pivotPathKey(childPath);
      const isCollapsed = !isLeaf && collapsed.has(id);
      const own = {
        cells: [...pending.cells, keyCell(child.key)],
        toggles: isLeaf
          ? pending.toggles
          : [...pending.toggles, { col: depth, id, collapsed: isCollapsed }],
      };
      if (isLeaf || isCollapsed) {
        const rest = Array.from({ length: labelCols - depth - 1 }, () =>
          textCell(""),
        );
        cells.push([...own.cells, ...rest, ...valueCells(child)]);
        rowsMeta.push({ path: childPath, toggles: own.toggles });
      } else {
        walk(child, depth + 1, childPath, own);
        if (options.subtotal) {
          const row = Array.from({ length: labelCols }, () =>
            textCell("", BOLD),
          );
          row[depth] = textCell(
            `${labels.subtotal} ${labelOf(child.key)}`,
            BOLD,
          );
          cells.push([...row, ...valueCells(child, BOLD)]);
          rowsMeta.push({ path: childPath, toggles: [] });
        }
      }
      pending = {
        cells: Array.from({ length: depth }, () => textCell("")),
        toggles: [],
      };
    }
  };
  if (rowFields.length) walk(root, 0, [], { cells: [], toggles: [] });

  if (options.grandTotal || !rowFields.length) {
    const row = Array.from({ length: labelCols }, () => textCell("", TOTAL));
    row[0] = textCell(labels.total, TOTAL);
    cells.push([...row, ...valueCells(root, TOTAL)]);
    rowsMeta.push({ path: [], toggles: [] });
  }

  const pathOf = new Map(
    aggregation.columns.map((c) => [c.id, c.path.map((k) => k.key)]),
  );
  return {
    cells,
    headerRows,
    labelCols,
    rows: rowsMeta,
    columns: columnIds.flatMap((id) =>
      Array.from({ length: Math.max(1, values.length) }, () => ({
        path: pathOf.get(id) ?? null,
      })),
    ),
  };
}

/** Định dạng ô giá trị: đếm và phần trăm theo phép tính, còn lại theo cột nguồn. */
export function pivotValueStyle(
  aggregate: Aggregate,
  showAs: ShowAs,
  source: CellStyle | undefined,
): CellStyle {
  if (showAs !== ShowAs.VALUE)
    return { format: SpreadsheetCellFormat.PERCENT, decimalPlaces: 1 };
  if (aggregate === Aggregate.COUNT || aggregate === Aggregate.COUNT_DISTINCT)
    return { format: SpreadsheetCellFormat.NUMBER };
  const format =
    source?.format && source.format !== SpreadsheetCellFormat.GENERAL
      ? source.format
      : SpreadsheetCellFormat.NUMBER;
  return source?.decimalPlaces === undefined
    ? { format }
    : { format, decimalPlaces: source.decimalPlaces };
}
