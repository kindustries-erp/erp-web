import { copyCells } from "./copy-cells.helper";
import { SpreadsheetFindScope } from "../domain/enums/spreadsheet.enum";
import type {
  EvaluatedCell,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import { parseCellAddress } from "./cell-address";

export interface SpreadsheetFindOptions {
  matchCase: boolean;
  scope: SpreadsheetFindScope;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toRe = (query: string, matchCase: boolean) =>
  new RegExp(escapeRe(query), matchCase ? "g" : "gi");

/** Chuỗi để tìm của một ô: công thức thì xét raw (FORMULAS) hoặc kết quả hiển thị (VALUES). */
function haystack(
  raw: string,
  evalCell: EvaluatedCell | undefined,
  scope: SpreadsheetFindScope,
): string {
  if (scope === SpreadsheetFindScope.FORMULAS || !raw.startsWith("="))
    return raw;
  return evalCell?.display ?? "";
}

/** Địa chỉ các ô khớp, theo thứ tự dòng rồi cột. */
export function findSpreadsheetMatches(
  sheet: SpreadsheetSheet,
  evalMap: Record<string, EvaluatedCell>,
  query: string,
  opts: SpreadsheetFindOptions,
): string[] {
  if (!query) return [];
  const re = toRe(query, opts.matchCase);
  return Object.entries(sheet.cells)
    .filter(([addr, cell]) => {
      re.lastIndex = 0;
      return re.test(haystack(cell.raw, evalMap[addr], opts.scope));
    })
    .map(([addr]) => addr)
    .sort((a, b) => {
      const pa = parseCellAddress(a)!;
      const pb = parseCellAddress(b)!;
      return pa.row - pb.row || pa.col - pb.col;
    });
}

/**
 * Thay `query` bằng `replacement` trong các ô `addrs` (sửa raw). Ở phạm vi VALUES,
 * ô công thức không bị đụng để tránh làm hỏng công thức. Trả sheet mới và số ô đã đổi.
 */
export function replaceInSpreadsheet(
  sheet: SpreadsheetSheet,
  addrs: string[],
  query: string,
  replacement: string,
  opts: SpreadsheetFindOptions,
): { sheet: SpreadsheetSheet; count: number } {
  if (!query) return { sheet, count: 0 };
  const re = toRe(query, opts.matchCase);
  const cells = copyCells(sheet.cells);
  let count = 0;
  for (const addr of addrs) {
    const cell = cells[addr];
    if (!cell) continue;
    const isFormula = cell.raw.startsWith("=");
    if (isFormula && opts.scope === SpreadsheetFindScope.VALUES) continue;
    const raw = cell.raw.replace(re, () => replacement);
    if (raw !== cell.raw) {
      cells[addr] = { ...cell, raw };
      count += 1;
    }
  }
  return { sheet: count ? { ...sheet, cells } : sheet, count };
}
