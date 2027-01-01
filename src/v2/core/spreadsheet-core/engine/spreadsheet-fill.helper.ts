import { copyCells } from "./copy-cells.helper";
import { SpreadsheetFillSeriesKind } from "../domain/enums/spreadsheet.enum";
import type {
  CellRawData,
  SelectionRange,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import {
  formatCellAddress,
  normalizeSelectionRange,
  shiftFormulaReferences,
} from "./cell-address";

const NUM_RE = /^-?\d+(?:\.\d+)?$/;
const DATE_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const TEXT_NUM_RE = /^(.*?)(\d+)$/;
const DAY_MS = 86_400_000;

const toDay = (raw: string): number | null => {
  const m = DATE_RE.exec(raw.trim());
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) / DAY_MS : null;
};
const fromDay = (day: number): string => {
  const d = new Date(day * DAY_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
};

/** Nhận dạng kiểu chuỗi từ các giá trị nguồn (một dòng hoặc một cột). */
export function detectFillSeriesKind(
  raws: string[],
): SpreadsheetFillSeriesKind {
  if (raws.length === 0) return SpreadsheetFillSeriesKind.COPY;
  if (raws.some((r) => r.startsWith("=")))
    return SpreadsheetFillSeriesKind.FORMULA;
  if (raws.length > 1 && raws.every((r) => NUM_RE.test(r.trim()))) {
    return SpreadsheetFillSeriesKind.NUMBER;
  }
  if (raws.every((r) => toDay(r) !== null))
    return SpreadsheetFillSeriesKind.DATE;
  const parts = raws.map((r) => TEXT_NUM_RE.exec(r));
  if (
    parts.every((p) => p && p[1].trim() !== "") &&
    parts.every((p) => p![1] === parts[0]![1])
  ) {
    return SpreadsheetFillSeriesKind.TEXT_NUMBER;
  }
  return SpreadsheetFillSeriesKind.COPY;
}

const stepOf = (nums: number[]) =>
  nums.length > 1 ? (nums[nums.length - 1] - nums[0]) / (nums.length - 1) : 1;

/** Giá trị thứ `k` (k ≥ 1) sau phần tử cuối của nguồn; `offset` là khoảng cách tới ô nguồn tương ứng (dùng cho công thức). */
function nextValue(
  raws: string[],
  kind: SpreadsheetFillSeriesKind,
  k: number,
  offset: { dRow: number; dCol: number; srcIndex: number },
): string {
  const last = raws[raws.length - 1];
  switch (kind) {
    case SpreadsheetFillSeriesKind.NUMBER: {
      const nums = raws.map(Number);
      return String(+(nums[nums.length - 1] + stepOf(nums) * k).toFixed(10));
    }
    case SpreadsheetFillSeriesKind.DATE: {
      const days = raws.map((r) => toDay(r) as number);
      return fromDay(days[days.length - 1] + stepOf(days) * k);
    }
    case SpreadsheetFillSeriesKind.TEXT_NUMBER: {
      const nums = raws.map((r) => Number(TEXT_NUM_RE.exec(r)![2]));
      const prefix = TEXT_NUM_RE.exec(last)![1];
      return `${prefix}${nums[nums.length - 1] + stepOf(nums) * k}`;
    }
    case SpreadsheetFillSeriesKind.FORMULA:
      return shiftFormulaReferences(
        raws[offset.srcIndex],
        offset.dRow,
        offset.dCol,
      );
    default:
      return raws[offset.srcIndex];
  }
}

/**
 * Kéo fill handle từ vùng `source` ra vùng `target` (target chứa source, nới theo một chiều).
 * Kéo xuống/phải: nối tiếp chuỗi; kéo lên/trái: chép lặp lại (công thức vẫn dời tham chiếu).
 */
export function applyFillHandle(
  sheet: SpreadsheetSheet,
  source: SelectionRange,
  target: SelectionRange,
): SpreadsheetSheet {
  const s = normalizeSelectionRange(source);
  const t = normalizeSelectionRange(target);
  const vertical = t.minRow < s.minRow || t.maxRow > s.maxRow;
  const forward = vertical ? t.maxRow > s.maxRow : t.maxCol > s.maxCol;
  const len = vertical ? s.maxRow - s.minRow + 1 : s.maxCol - s.minCol + 1;
  const lines = vertical ? [s.minCol, s.maxCol] : [s.minRow, s.maxRow];
  const cells = copyCells(sheet.cells);

  for (let line = lines[0]; line <= lines[1]; line += 1) {
    const src: (CellRawData | undefined)[] = Array.from(
      { length: len },
      (_, i) =>
        cells[
          vertical
            ? formatCellAddress(s.minRow + i, line)
            : formatCellAddress(line, s.minCol + i)
        ],
    );
    const raws = src.map((c) => c?.raw ?? "");
    const kind = forward
      ? detectFillSeriesKind(raws)
      : SpreadsheetFillSeriesKind.COPY;
    const from = vertical
      ? forward
        ? s.maxRow + 1
        : t.minRow
      : forward
        ? s.maxCol + 1
        : t.minCol;
    const to = vertical
      ? forward
        ? t.maxRow
        : s.minRow - 1
      : forward
        ? t.maxCol
        : s.minCol - 1;
    for (let pos = from; pos <= to; pos += 1) {
      const start = vertical ? s.minRow : s.minCol;
      const srcIndex = (((pos - start) % len) + len) % len;
      const delta = pos - (start + srcIndex);
      const k = pos - (vertical ? s.maxRow : s.maxCol);
      const raw =
        !forward && raws[srcIndex].startsWith("=")
          ? shiftFormulaReferences(
              raws[srcIndex],
              vertical ? delta : 0,
              vertical ? 0 : delta,
            )
          : nextValue(raws, kind, k, {
              dRow: vertical ? delta : 0,
              dCol: vertical ? 0 : delta,
              srcIndex,
            });
      const addr = vertical
        ? formatCellAddress(pos, line)
        : formatCellAddress(line, pos);
      const style = src[srcIndex]?.style;
      if (raw === "" && !style) delete cells[addr];
      else cells[addr] = { raw, ...(style ? { style: { ...style } } : {}) };
    }
  }
  return { ...sheet, cells };
}

/**
 * Ctrl+Enter: ghi `raw` vào mọi ô trong vùng chọn (giữ style từng ô). Công thức được dời
 * tham chiếu tương đối theo khoảng cách tới ô hiện hành `selection.start`.
 */
export function fillSelectionWithRaw(
  sheet: SpreadsheetSheet,
  selection: SelectionRange,
  raw: string,
): SpreadsheetSheet {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(selection);
  const anchor = selection.start;
  const cells = copyCells(sheet.cells);
  for (let r = minRow; r <= maxRow; r += 1) {
    for (let c = minCol; c <= maxCol; c += 1) {
      const addr = formatCellAddress(r, c);
      const next = raw.startsWith("=")
        ? shiftFormulaReferences(raw, r - anchor.row, c - anchor.col)
        : raw;
      const style = cells[addr]?.style;
      if (next === "" && !style) delete cells[addr];
      else cells[addr] = { raw: next, ...(style ? { style } : {}) };
    }
  }
  return { ...sheet, cells };
}
