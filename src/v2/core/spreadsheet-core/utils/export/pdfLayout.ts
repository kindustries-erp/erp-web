import { SpreadsheetCellAlign } from "../../domain/enums/spreadsheet.enum";
import type { CellStyle } from "../../domain/types/spreadsheet.types";
import { wrapText, type MeasureText } from "./pdfText";
import type { SheetView, SheetViewCell } from "./sheetView";

/** Lưới trên màn hình dùng chữ 12px = 9pt; 1px = 0,75pt. */
const PX = 0.75;
const BASE_FONT = 9;
/** Nhỏ hơn mức này thì khó đọc: tách nhóm cột sang trang sau. */
export const PDF_MIN_FONT = 6;
const LINE = 1.25;
const PAD_X = 3;
const PAD_Y = 2;
const INDENT = 9;

export interface PdfArea {
  width: number;
  height: number;
}

export interface PdfCell {
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  lines: { text: string; x: number; y: number; width: number }[];
  style?: CellStyle;
}

export interface PdfPage {
  cells: PdfCell[];
  /** Số dòng dữ liệu đã xếp, cộng dồn qua các nhóm cột, để báo tiến độ. */
  done: number;
  total: number;
}

/** Chia cột thành các nhóm vừa bề ngang ở cỡ chữ nhỏ nhất; nhóm sau lặp lại các cột đầu. */
export function groupPdfColumns(
  widths: number[],
  frozen: number,
  areaWidth: number,
): { groups: number[][]; scale: number } {
  const limit = areaWidth / (PDF_MIN_FONT / BASE_FONT);
  const size = (col: number) => Math.min(widths[col] * PX, limit);
  const sum = (cols: number[]) => cols.reduce((s, c) => s + size(c), 0);
  const all = widths.map((_, i) => i);
  if (sum(all) <= limit)
    return { groups: [all], scale: Math.min(1, areaWidth / sum(all)) };

  let repeat = all.slice(0, Math.max(1, frozen));
  if (sum(repeat) > limit / 2) repeat = all.slice(0, 1);
  if (sum(repeat) > limit / 2) repeat = [];
  const groups: number[][] = [[]];
  for (const col of all) {
    const last = groups[groups.length - 1];
    if (last.length && sum(last) + size(col) > limit)
      groups.push([...repeat, col]);
    else last.push(col);
  }
  return {
    groups,
    scale: Math.min(1, ...groups.map((g) => areaWidth / sum(g))),
  };
}

/** Xếp sheet lên các trang, từng trang một để nơi vẽ nhường lượt cho giao diện. */
export function* layoutPdfPages(
  view: SheetView,
  area: PdfArea,
  measure: MeasureText,
): Generator<PdfPage> {
  if (!view.rowCount || !view.widths.length) return;
  const { groups, scale } = groupPdfColumns(
    view.widths,
    view.frozenCols,
    area.width,
  );
  const padX = PAD_X * scale;
  const padY = PAD_Y * scale;
  const headers = new Set(view.headerRows);
  const total = view.rowCount * groups.length;
  let done = 0;

  for (const cols of groups) {
    const colWidths = cols.map((c) =>
      Math.min(view.widths[c] * PX * scale, area.width),
    );
    const colX = colWidths.map((_, i) =>
      colWidths.slice(0, i).reduce((s, w) => s + w, 0),
    );
    const fontOf = (cell: SheetViewCell) =>
      (cell.style?.fontSize ? cell.style.fontSize * PX : BASE_FONT) * scale;
    const spanWidth = (i: number, cell: SheetViewCell) => {
      let width = colWidths[i];
      for (let k = 1; k < cell.colSpan && cols[i + k] === cols[i] + k; k += 1)
        width += colWidths[i + k];
      return width;
    };
    const indentOf = (cell: SheetViewCell) =>
      (cell.style?.indent ?? 0) * INDENT * scale;
    const linesOf = (i: number, cell: SheetViewCell) => {
      const font = fontOf(cell);
      // Số không xuống dòng: dài quá thì thu chữ khi vẽ.
      if (cell.number !== null || !cell.text) return [cell.text];
      return wrapText(
        cell.text,
        spanWidth(i, cell) - padX * 2 - indentOf(cell),
        (part) => measure(part, Boolean(cell.style?.bold)) * font,
        Math.max(1, Math.floor((area.height * 0.4) / (font * LINE))),
      );
    };

    interface Line {
      row: number;
      height: number;
      cells: { i: number; cell: SheetViewCell; lines: string[] }[];
    }
    const readLine = (row: number): Line => {
      let height = BASE_FONT * scale * LINE + padY * 2;
      const cells = cols.flatMap((col, i) => {
        const cell = view.cellAt(row, col);
        if (!cell) return [];
        const lines = linesOf(i, cell);
        if (cell.rowSpan === 1)
          height = Math.max(
            height,
            lines.length * fontOf(cell) * LINE + padY * 2,
          );
        return [{ i, cell, lines }];
      });
      return { row, height, cells };
    };

    const place = (lines: Line[]): PdfCell[] => {
      const out: PdfCell[] = [];
      let y = 0;
      lines.forEach((line, n) => {
        for (const { i, cell, lines: text } of line.cells) {
          const width = spanWidth(i, cell);
          let height = line.height;
          // Ô gộp chỉ phủ các dòng còn nằm trên cùng trang.
          for (let k = 1; k < cell.rowSpan; k += 1) {
            if (lines[n + k]?.row !== line.row + k) break;
            height += lines[n + k].height;
          }
          const isBold = Boolean(cell.style?.bold);
          const room = width - padX * 2 - indentOf(cell);
          const widest = Math.max(...text.map((t) => measure(t, isBold)));
          const fontSize = Math.min(
            fontOf(cell),
            widest > 0 ? room / widest : Infinity,
          );
          const align =
            cell.style?.align ??
            (cell.number === null
              ? SpreadsheetCellAlign.LEFT
              : SpreadsheetCellAlign.RIGHT);
          const top = y + (height - text.length * fontSize * LINE) / 2;
          out.push({
            x: colX[i],
            y,
            width,
            height,
            fontSize,
            style: cell.style,
            lines: text.map((t, k) => {
              const size = measure(t, isBold) * fontSize;
              const free = room - size;
              const shift =
                align === SpreadsheetCellAlign.RIGHT
                  ? free
                  : align === SpreadsheetCellAlign.CENTER
                    ? free / 2
                    : 0;
              return {
                text: t,
                x: colX[i] + padX + indentOf(cell) + Math.max(0, shift),
                y: top + (k + 0.8) * fontSize * LINE,
                width: size,
              };
            }),
          });
        }
        y += line.height;
      });
      return out;
    };

    const headerLines = view.headerRows.map(readLine);
    const headerHeight = headerLines.reduce((s, l) => s + l.height, 0);
    const repeated = headerHeight <= area.height * 0.4 ? headerLines : [];
    const used0 = repeated.length ? headerHeight : 0;
    // Dòng nằm trên dòng tên cột (ví dụ tên báo cáo) đứng trước, không lặp lại.
    const first = view.headerRows[0] ?? 0;
    let page: Line[] = [];
    let used = 0;
    let hasHeader = false;
    for (let row = 0; row < view.rowCount; row += 1) {
      const isHeader = repeated.length > 0 && headers.has(row);
      const line = isHeader
        ? repeated[view.headerRows.indexOf(row)]
        : readLine(row);
      if (page.length && used + line.height > area.height) {
        yield { cells: place(page), done, total };
        page = row > first && repeated.length && !isHeader ? [...repeated] : [];
        used = page.length ? used0 : 0;
        hasHeader = page.length > 0;
      }
      if (!(isHeader && hasHeader && page.includes(line))) {
        page.push(line);
        used += line.height;
      }
      done += 1;
    }
    yield { cells: place(page), done, total };
  }
}
