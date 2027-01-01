import {
  SpreadsheetPivotLayout as Layout,
  SpreadsheetPivotSubtotalPosition as Position,
} from "../../domain/enums/pivot.enum";
import type {
  CellRawData,
  CellStyle,
} from "../../domain/types/spreadsheet.types";
import type { PivotNode } from "./pivot-aggregate";
import type { PivotDisplay } from "./pivot-display";
import { pivotPathKey, type PivotKey } from "./pivot-key.helper";

/** Dòng kết quả ứng với nhóm nào, để thu gọn và xem dòng gốc. */
export interface PivotRowMeta {
  /** Khóa nhóm từ ngoài vào trong; rỗng là tổng cộng. */
  path: string[];
  /** Cột chứa nút thu gọn, và nhóm đó đang thu gọn hay không. */
  toggles: { col: number; id: string; collapsed: boolean }[];
  /** Dòng tên nhóm không kèm số (tổng phụ nằm cuối nhóm hoặc không hiện). */
  labelOnly?: boolean;
}

export interface PivotRowsParams {
  root: PivotNode;
  /** Số trường ở ô Hàng. */
  levels: number;
  labelCols: number;
  display: PivotDisplay;
  collapsed: Set<string>;
  sortNodes: (nodes: PivotNode[]) => PivotNode[];
  keyCell: (key: PivotKey, style?: CellStyle) => CellRawData;
  subtotalCell: (key: PivotKey) => CellRawData;
  valueCells: (node: PivotNode, style?: CellStyle) => CellRawData[];
}

const BOLD: CellStyle = { bold: true };
const blankCells = (count: number, style?: CellStyle): CellRawData[] =>
  Array.from({ length: count }, () => ({
    raw: "",
    ...(style ? { style } : {}),
  }));

/** Các dòng nhóm của pivot theo ba kiểu bảng; tiêu đề và dòng tổng cộng do nơi gọi thêm. */
export function buildPivotRows(params: PivotRowsParams): {
  cells: CellRawData[][];
  rows: (PivotRowMeta | null)[];
} {
  const { levels, labelCols, display, collapsed } = params;
  const { keyCell, subtotalCell, valueCells, sortNodes } = params;
  const cells: CellRawData[][] = [];
  const rows: (PivotRowMeta | null)[] = [];
  const isTabular = display.layout === Layout.TABULAR;
  const isCompact = display.layout === Layout.COMPACT;

  const push = (line: CellRawData[], meta: PivotRowMeta | null) => {
    cells.push(line);
    rows.push(meta);
  };
  const pushBlank = () => {
    if (rows[rows.length - 1] !== null) push([], null);
  };
  /** Ghép nhãn nhóm ngoài, nhãn của dòng và các ô trống tới hết phần nhãn. */
  const labels = (outer: PivotKey[], own: CellRawData, style?: CellStyle) => {
    if (isCompact)
      return [
        outer.length
          ? { ...own, style: { ...own.style, indent: outer.length } }
          : own,
      ];
    const before = display.repeatLabels
      ? outer.map((key) => keyCell(key, style))
      : blankCells(outer.length, style);
    return [...before, own, ...blankCells(labelCols - outer.length - 1, style)];
  };
  const subtotalRow = (node: PivotNode, outer: PivotKey[], path: string[]) =>
    push(
      [
        ...labels(outer, subtotalCell(node.key), BOLD),
        ...valueCells(node, BOLD),
      ],
      { path, toggles: [] },
    );

  const walkTabular = (
    node: PivotNode,
    outer: PivotKey[],
    /** Nhãn nhóm ngoài chưa ghi: nằm ở dòng đầu tiên của nhóm. */
    lead: { from: number; toggles: PivotRowMeta["toggles"] },
  ) => {
    const depth = outer.length;
    let pending = lead;
    for (const child of sortNodes([...node.children.values()])) {
      const path = [...outer.map((k) => k.key), child.key.key];
      const isLeaf = depth === levels - 1;
      const id = pivotPathKey(path);
      const isCollapsed = !isLeaf && collapsed.has(id);
      const toggles = isLeaf
        ? pending.toggles
        : [...pending.toggles, { col: depth, id, collapsed: isCollapsed }];
      if (isLeaf || isCollapsed) {
        const shown = outer.map((key, i) =>
          i >= pending.from || display.repeatLabels
            ? keyCell(key)
            : { raw: "" },
        );
        push(
          [
            ...shown,
            keyCell(child.key),
            ...blankCells(labelCols - depth - 1),
            ...valueCells(child),
          ],
          { path, toggles },
        );
      } else {
        walkTabular(child, [...outer, child.key], {
          from: pending.from,
          toggles,
        });
        if (display.subtotal) subtotalRow(child, outer, path);
      }
      if (!isLeaf && display.blankRows) pushBlank();
      pending = { from: depth, toggles: [] };
    }
  };

  const walkOutline = (node: PivotNode, outer: PivotKey[]) => {
    const depth = outer.length;
    for (const child of sortNodes([...node.children.values()])) {
      const path = [...outer.map((k) => k.key), child.key.key];
      if (depth === levels - 1) {
        push([...labels(outer, keyCell(child.key)), ...valueCells(child)], {
          path,
          toggles: [],
        });
        continue;
      }
      const id = pivotPathKey(path);
      const isCollapsed = collapsed.has(id);
      const hasValues = isCollapsed || display.subtotal === Position.TOP;
      push(
        [
          ...labels(outer, keyCell(child.key, BOLD), BOLD),
          ...(hasValues ? valueCells(child, BOLD) : []),
        ],
        {
          path,
          toggles: [{ col: isCompact ? 0 : depth, id, collapsed: isCollapsed }],
          ...(hasValues ? {} : { labelOnly: true }),
        },
      );
      if (!isCollapsed) {
        walkOutline(child, [...outer, child.key]);
        if (display.subtotal === Position.BOTTOM)
          subtotalRow(child, outer, path);
      }
      if (display.blankRows) pushBlank();
    }
  };

  if (isTabular) walkTabular(params.root, [], { from: 0, toggles: [] });
  else walkOutline(params.root, []);
  if (!display.totalRow && rows[rows.length - 1] === null) {
    cells.pop();
    rows.pop();
  }
  return { cells, rows };
}
