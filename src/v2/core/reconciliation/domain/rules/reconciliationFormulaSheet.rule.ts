import {
  evaluateWorkbook,
  formatCellAddress,
  type CellStyle,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import type { SheetGridFlow } from "../types/sheetGrid.types";
import type {
  FormulaColumn,
  FormulaSheetLayout,
} from "./reconciliationFormulaLayout.rule";
import {
  RECON_HEADER_STYLE,
  RECON_SUM_HEADER_STYLE,
} from "./reconciliationWorkbook.rule";

/** Giá trị của cột Thu / Chi; hàng tổng cộng theo chữ này. */
export const FLOW_TEXT: Record<SheetGridFlow, string> = {
  in: "Thu",
  out: "Chi",
};

/** Màu khu vực kèm màu chữ cố định, đọc được ở cả nền sáng và tối. */
const ZONE_STYLE = {
  fill: { bg: "#fef3c7", color: "#1f2937" },
  view: { bg: "#e5e7eb", color: "#1f2937" },
} satisfies Record<string, CellStyle>;
/** Độ dài ghi chú ô mà API nhận. */
const NOTE_MAX = 1000;

const headerCell = (column: FormulaColumn) => ({
  raw: column.header,
  style: {
    ...(column.sum ? RECON_SUM_HEADER_STYLE : RECON_HEADER_STYLE),
    ...ZONE_STYLE[
      column.zone === "fill" || column.tone === "fill" ? "fill" : "view"
    ],
  },
  ...(column.hint && { note: column.hint.slice(0, NOTE_MAX) }),
});

/** Hàng không hiện trên trang, vì bất kỳ điều kiện nào. */
function hiddenRowsOf({ source, firstRow }: FormulaSheetLayout): number[] {
  const { rows, hiddenRowIds, filters = [] } = source;
  return rows.flatMap((row, r) =>
    hiddenRowIds.has(row.id) || filters.some((f) => !f.rowIds.has(row.id))
      ? [firstRow + r]
      : [],
  );
}

/** Ghép ô với tên cột, cố định, ẩn hiện, vùng lọc. Hàng bị lọc tạm để ẩn; `applyColumnFilters` đổi thành điều kiện lọc. */
export function toFormulaSheet(
  layout: FormulaSheetLayout,
  cells: SpreadsheetSheet["cells"],
): SpreadsheetSheet {
  const { source, columns, headerRow, firstRow, sheetId } = layout;
  columns.forEach((column, c) => {
    cells[formatCellAddress(headerRow, c)] = headerCell(column);
  });
  const lastRow = firstRow + source.rows.length - 1;
  const hiddenRows = hiddenRowsOf(layout);
  const hiddenCols = columns.flatMap((c, i) => (c.hidden ? [i] : []));
  return {
    id: sheetId,
    name: source.label,
    rowCount: Math.max(50, lastRow + 1),
    colCount: Math.max(12, columns.length),
    colWidths: Object.fromEntries(columns.map((c, i) => [i, c.width])),
    freezeRow: firstRow,
    freezeCol: columns.map((c) => Boolean(c.pinned)).lastIndexOf(true) + 1,
    ...(source.rows.length && {
      filterRow: headerRow,
      filterRowEnd: lastRow,
      filterColRange: [0, source.columns.length - 1] as [number, number],
    }),
    ...(hiddenRows.length && { hiddenRows }),
    ...(hiddenCols.length && { hiddenCols }),
    cells,
  };
}

/**
 * Đổi điều kiện lọc trên trang thành bộ lọc thật của bảng tính, để bỏ lọc thì hàng hiện lại. Cột nào lọc theo chữ của ô
 * mà ra khác các hàng trên trang (vd. hàng sau của cùng chứng từ để trống kết luận) thì giữ cách ẩn hàng.
 */
export function applyColumnFilters(
  sheets: SpreadsheetSheet[],
  layouts: FormulaSheetLayout[],
): SpreadsheetSheet[] {
  if (!layouts.some(({ source }) => source.filters?.length)) return sheets;
  const values = evaluateWorkbook(sheets);
  return sheets.map((sheet, i) => {
    const layout = layouts[i];
    const { source, columnAt, firstRow } = layout;
    const columnFilters: Record<string, string[]> = {};
    const held = (source.filters ?? []).filter(({ key, rowIds }) => {
      const col = columnAt.get(key);
      if (col === undefined || col in columnFilters || !rowIds.size)
        return true;
      const textOf = (r: number) =>
        values[sheet.id]?.[formatCellAddress(firstRow + r, col)]?.display ?? "";
      const allowed = new Set<string>();
      source.rows.forEach((row, r) => {
        if (rowIds.has(row.id)) allowed.add(textOf(r));
      });
      const exact = source.rows.every(
        (row, r) => rowIds.has(row.id) || !allowed.has(textOf(r)),
      );
      if (exact) columnFilters[col] = [...allowed];
      return !exact;
    });
    if (!Object.keys(columnFilters).length) return sheet;
    const hiddenRows = hiddenRowsOf({
      ...layout,
      source: { ...source, filters: held },
    });
    return {
      ...sheet,
      columnFilters,
      hiddenRows: hiddenRows.length ? hiddenRows : undefined,
    };
  });
}
