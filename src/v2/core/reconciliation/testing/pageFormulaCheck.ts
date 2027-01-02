import {
  colIndexToLetters,
  evaluateWorkbook,
  formatCellAddress,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import { sheetCellFormula } from "../domain/rules/sheetCellFormula.rule";
import type { ReconciliationFormulaSource } from "../domain/types/reconciliationFormula.types";

/**
 * Chỉ dùng trong test: đặt các sheet đúng chữ cột, số hàng trên trang rồi tính lại mọi công thức mà thanh nhập hiện.
 * Trả số công thức đã kiểm và các ô ra khác số của trang.
 */
export function checkPageFormulas(sources: ReconciliationFormulaSource[]) {
  const last = Math.max(1, ...sources.map((s) => s.rows.length));
  const wrong: string[] = [];
  const checked: Record<string, Set<string>> = {};
  const expected: [
    sheet: string,
    addr: string,
    value: unknown,
    text: string,
  ][] = [];
  const letterOfHelper = (source: ReconciliationFormulaSource, name: string) =>
    colIndexToLetters(
      source.columns.length +
        (source.spec?.helpers ?? []).findIndex((h) => h.header === name),
    );
  const sheets = sources.map((source): SpreadsheetSheet => {
    const { columns, rows, spec } = source;
    const context = {
      ...source,
      rowAt: new Map(rows.map((r, i) => [r.id, i + 1])),
      sheetOf: (key: string) => sources.find((s) => s.key === key),
      flow: { header: "", text: { in: "", out: "" } },
    };
    const cells: SpreadsheetSheet["cells"] = {};
    rows.forEach((row, r) => {
      columns.forEach(({ key }, c) => {
        const value = row.cells[key];
        const addr = formatCellAddress(r, c);
        const found = sheetCellFormula(context, row.id, key);
        if (!found) {
          cells[addr] = { raw: String(value ?? "") };
          return;
        }
        if (!("formula" in found)) {
          wrong.push(`${source.key}!${addr} ${key}: bị lọc`);
          return;
        }
        // Cột phụ trang chỉ ghi tên: đổi sang cột nối sau để tính được.
        const raw = found.formula
          .replace(/'([^']+)'!\[([^\]]+)\]/g, (_, label, name) => {
            const target = sources.find((s) => s.label === label)!;
            const col = letterOfHelper(target, name);
            return `'${label}'!${col}1:${col}${last}`;
          })
          .replace(
            /\[([^\]]+)\]/g,
            (_, name) => `${letterOfHelper(source, name)}${r + 1}`,
          )
          .replace(/\b([A-Z]+):\1(?![A-Z0-9])/g, `$11:$1${last}`);
        cells[addr] = { raw };
        (checked[source.key] ??= new Set()).add(key);
        expected.push([source.key, addr, value, raw]);
      });
      spec?.helpers?.forEach((h, i) => {
        cells[formatCellAddress(r, columns.length + i)] = {
          raw: String(h.value(row) ?? ""),
        };
      });
    });
    return {
      id: source.key,
      name: source.label,
      rowCount: last,
      colCount: columns.length + (spec?.helpers?.length ?? 0),
      cells,
    };
  });
  const values = evaluateWorkbook(sheets);
  for (const [sheet, addr, value, raw] of expected) {
    const got = values[sheet][addr]?.value;
    const same =
      typeof value === "number"
        ? Math.abs(Number(got) - value) < 0.01
        : got === value;
    if (!same) wrong.push(`${sheet}!${addr} ${raw} = ${got}, trang: ${value}`);
  }
  return { wrong, checked };
}
