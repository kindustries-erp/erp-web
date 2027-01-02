import {
  copyCells,
  SpreadsheetBorderLineStyle,
  SpreadsheetBorderPreset,
} from "../model";
import {
  evaluateWorkbook,
  expandRangeCoords,
  formatCellAddress,
  hasActiveColumnFilters,
  normalizeSelectionRange,
  parseSmartNumber,
  rowPassesFilters,
  type CellBorderEdge,
  type CellBorderStyle,
  type CellRawData,
  type CellStyle,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

/** Giữ tên cũ cho tương thích; giá trị là enum `SpreadsheetBorderPreset`. */
export type BorderPreset = SpreadsheetBorderPreset;

export function createDefaultSheet(index = 1): SpreadsheetSheet {
  return {
    id: `sheet-${index}-${Date.now()}`,
    name: `Sheet${index}`,
    rowCount: 50,
    colCount: 20,
    colWidths: {},
    rowHeights: {},
    freezeRow: 0,
    filterRow: null,
    columnFilters: {},
    cells: {},
  };
}

export function updateCellInSheet(
  sheet: SpreadsheetSheet,
  addr: string,
  rawInput: string,
): SpreadsheetSheet {
  const upper = addr.toUpperCase();
  const prev = sheet.cells[upper];
  const parsed = parseSmartNumber(rawInput);
  const nextRaw = parsed.isNumeric ? parsed.raw : rawInput;
  const nextStyle =
    parsed.suggestedFormat && !prev?.style?.format
      ? { ...prev?.style, format: parsed.suggestedFormat }
      : prev?.style;

  const note = prev?.note;
  const nextCells = copyCells(sheet.cells);
  if (nextRaw === "" && !nextStyle && !note) {
    delete nextCells[upper];
  } else {
    nextCells[upper] = {
      raw: nextRaw,
      ...(nextStyle ? { style: nextStyle } : {}),
      ...(note ? { note } : {}),
    };
  }
  return { ...sheet, cells: nextCells };
}

export function applyStyleToRange(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
  patch: Partial<CellStyle>,
): SpreadsheetSheet {
  const coords = expandRangeCoords(range.start, range.end);
  const nextCells = copyCells(sheet.cells);
  for (const { row, col } of coords) {
    const addr = formatCellAddress(row, col);
    const prev = nextCells[addr] ?? { raw: "" };
    nextCells[addr] = {
      ...prev,
      style: { ...prev.style, ...patch },
    };
  }
  return { ...sheet, cells: nextCells };
}

export function applyBorderToRange(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
  preset: BorderPreset,
  edge: CellBorderEdge = {
    style: SpreadsheetBorderLineStyle.THIN,
    color: "var(--foreground)",
  },
): SpreadsheetSheet {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const nextCells = copyCells(sheet.cells);

  for (let r = minRow; r <= maxRow; r += 1) {
    for (let c = minCol; c <= maxCol; c += 1) {
      const addr = formatCellAddress(r, c);
      const prev = nextCells[addr] ?? { raw: "" };
      const border: CellBorderStyle = { ...prev.style?.border };

      if (preset === SpreadsheetBorderPreset.NONE) {
        const nextStyle = { ...prev.style };
        delete nextStyle.border;
        nextCells[addr] = { ...prev, style: nextStyle };
        continue;
      }

      if (preset === SpreadsheetBorderPreset.ALL) {
        border.top = edge;
        border.right = edge;
        border.bottom = edge;
        border.left = edge;
      } else if (preset === SpreadsheetBorderPreset.OUTER) {
        if (r === minRow) border.top = edge;
        if (r === maxRow) border.bottom = edge;
        if (c === minCol) border.left = edge;
        if (c === maxCol) border.right = edge;
      } else {
        border[preset as keyof CellBorderStyle] = edge;
      }

      nextCells[addr] = {
        ...prev,
        style: { ...prev.style, border },
      };
    }
  }
  return { ...sheet, cells: nextCells };
}

export function clearFormatInRange(
  sheet: SpreadsheetSheet,
  range: SelectionRange,
): SpreadsheetSheet {
  const coords = expandRangeCoords(range.start, range.end);
  const nextCells = copyCells(sheet.cells);
  for (const { row, col } of coords) {
    const addr = formatCellAddress(row, col);
    const prev = nextCells[addr];
    if (!prev) continue;
    if (!prev.raw) delete nextCells[addr];
    else nextCells[addr] = { raw: prev.raw };
  }
  return { ...sheet, cells: nextCells };
}

export function computeSelectionStats(
  range: SelectionRange,
  evalMap: Record<string, EvaluatedCell>,
): { sum: number; avg: number; count: number; numericCount: number } {
  const coords = expandRangeCoords(range.start, range.end);
  let sum = 0;
  let count = 0;
  let numericCount = 0;

  for (const { row, col } of coords) {
    const addr = formatCellAddress(row, col);
    const cell = evalMap[addr];
    if (!cell || cell.raw === "") continue;
    count += 1;
    if (typeof cell.value === "number" && Number.isFinite(cell.value)) {
      sum += cell.value;
      numericCount += 1;
    }
  }
  return {
    sum,
    avg: numericCount > 0 ? sum / numericCount : 0,
    count,
    numericCount,
  };
}

export function computeVisibleRowSet(
  sheet: SpreadsheetSheet,
  evalMap: Record<string, EvaluatedCell>,
): Set<number> | null {
  const filtering = hasActiveColumnFilters(sheet);
  const hidden = new Set(sheet.hiddenRows ?? []);
  if (!filtering && hidden.size === 0) return null;
  const display = (addr: string) => evalMap[addr]?.display ?? "";
  const visible = new Set<number>();
  for (let r = 0; r < sheet.rowCount; r += 1) {
    if (hidden.has(r)) continue;
    if (!filtering || rowPassesFilters(sheet, r, display)) visible.add(r);
  }
  return visible;
}

/** Thêm các hàng đang bị bộ lọc giấu vào `hiddenRows`: máy chủ dựng file không tính được công thức để tự lọc. */
export function hideFilteredRows(
  sheets: SpreadsheetSheet[],
): SpreadsheetSheet[] {
  if (!sheets.some(hasActiveColumnFilters)) return sheets;
  const values = evaluateWorkbook(sheets);
  return sheets.map((sheet) => {
    if (!hasActiveColumnFilters(sheet)) return sheet;
    const visible = computeVisibleRowSet(sheet, values[sheet.id] ?? {});
    const hiddenRows = Array.from(
      { length: sheet.rowCount },
      (_, row) => row,
    ).filter((row) => !visible?.has(row));
    return { ...sheet, hiddenRows };
  });
}

export function sortSheetByColumn(
  sheet: SpreadsheetSheet,
  col: number,
  direction: "asc" | "desc",
  evalMap: Record<string, EvaluatedCell>,
): SpreadsheetSheet {
  const startRow =
    sheet.filterRow !== undefined && sheet.filterRow !== null
      ? sheet.filterRow + 1
      : 0;
  const endRow =
    sheet.filterRowEnd !== undefined && sheet.filterRowEnd !== null
      ? Math.min(sheet.rowCount - 1, sheet.filterRowEnd)
      : sheet.rowCount - 1;
  const rowsWithData: {
    rowIdx: number;
    sortKey: string | number;
    data: Record<number, CellRawData>;
  }[] = [];

  for (let r = startRow; r <= endRow; r += 1) {
    const rowData: Record<number, CellRawData> = {};
    let hasAny = false;
    for (let c = 0; c < sheet.colCount; c += 1) {
      const addr = formatCellAddress(r, c);
      if (sheet.cells[addr]) {
        rowData[c] = sheet.cells[addr];
        hasAny = true;
      }
    }
    if (!hasAny) continue;
    const keyAddr = formatCellAddress(r, col);
    const ev = evalMap[keyAddr];
    const sortKey =
      typeof ev?.value === "number"
        ? ev.value
        : (ev?.display ?? "").toLowerCase();
    rowsWithData.push({ rowIdx: r, sortKey, data: rowData });
  }

  const collator = new Intl.Collator("vi");
  rowsWithData.sort((a, b) => {
    const cmp =
      typeof a.sortKey === "number" && typeof b.sortKey === "number"
        ? a.sortKey - b.sortKey
        : collator.compare(String(a.sortKey), String(b.sortKey));
    return direction === "asc" ? cmp : -cmp;
  });

  const nextCells: Record<string, CellRawData> = {};
  for (const [addr, cell] of Object.entries(sheet.cells)) {
    const match = /^[A-Z]+(\d+)$/.exec(addr);
    if (match) {
      const r0 = Number(match[1]) - 1;
      if (r0 < startRow || r0 > endRow) nextCells[addr] = cell;
    }
  }

  rowsWithData.forEach((entry, idx) => {
    const targetRow = startRow + idx;
    for (const [colKey, cell] of Object.entries(entry.data)) {
      nextCells[formatCellAddress(targetRow, Number(colKey))] = cell;
    }
  });

  return { ...sheet, cells: nextCells };
}

/** Bật lọc tại dòng (hoặc vùng cột đang quét), hoặc tắt lọc nếu đang bật (xóa luôn điều kiện lọc). */
export function toggleFilterRow(
  sheet: SpreadsheetSheet,
  target: number | SelectionRange,
): SpreadsheetSheet {
  const isOn = sheet.filterRow !== undefined && sheet.filterRow !== null;
  if (isOn) {
    return {
      ...sheet,
      filterRow: null,
      filterRowEnd: null,
      filterColRange: null,
      columnFilters: {},
    };
  }
  if (typeof target === "number") {
    return {
      ...sheet,
      filterRow: target,
      filterRowEnd: null,
      filterColRange: null,
      columnFilters: {},
    };
  }
  const norm = normalizeSelectionRange(target);
  const isPartialColRange =
    norm.maxCol > norm.minCol &&
    !(norm.minCol === 0 && norm.maxCol === sheet.colCount - 1);
  const isPartialRowRange =
    norm.maxRow > norm.minRow &&
    !(norm.minRow === 0 && norm.maxRow === sheet.rowCount - 1);
  return {
    ...sheet,
    filterRow: norm.minRow,
    filterRowEnd: isPartialRowRange ? norm.maxRow : null,
    filterColRange: isPartialColRange ? [norm.minCol, norm.maxCol] : null,
    columnFilters: {},
  };
}

/** Đặt danh sách giá trị được giữ của cột; null hoặc rỗng là bỏ lọc cột đó. */
export function setColumnFilterValues(
  sheet: SpreadsheetSheet,
  col: number,
  allowedValues: string[] | null,
): SpreadsheetSheet {
  const nextFilters = { ...sheet.columnFilters };
  if (!allowedValues || allowedValues.length === 0)
    delete nextFilters[String(col)];
  else nextFilters[String(col)] = allowedValues;
  return { ...sheet, columnFilters: nextFilters };
}

/** Ngày hôm nay theo giờ máy, dạng YYYY-MM-DD. */
export function todayIsoDate(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
