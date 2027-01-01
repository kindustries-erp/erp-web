import type { SheetView } from "./sheetView";

/** Dấu ngăn cột. Chấm phẩy đi với số thập phân dấu phẩy, đúng cách Excel tiếng Việt đọc file. */
export enum CsvSeparator {
  SEMICOLON = ";",
  COMMA = ",",
}

/** Chữ mà Excel sẽ chạy như công thức khi mở file CSV. */
const RUNS_AS_FORMULA = /^[=+\-@\t\r]/;

const numberText = (value: number, separator: CsvSeparator) => {
  const text = String(Number(value.toPrecision(15)));
  return separator === CsvSeparator.SEMICOLON ? text.replace(".", ",") : text;
};

const quote = (text: string) =>
  /["\n\r;,]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;

/** File CSV của phần đang hiện; có BOM để Excel đọc đúng tiếng Việt. */
export function buildSheetCsv(
  view: SheetView,
  separator: CsvSeparator,
): string {
  const lines: string[] = [];
  for (let row = 0; row < view.rowCount; row += 1)
    lines.push(
      view.widths
        .map((_, col) => {
          const cell = view.cellAt(row, col);
          if (!cell) return "";
          if (cell.number !== null)
            return quote(numberText(cell.number, separator));
          return quote(
            RUNS_AS_FORMULA.test(cell.text) ? `'${cell.text}` : cell.text,
          );
        })
        .join(separator),
    );
  return `\uFEFF${lines.join("\r\n")}`;
}
