import { copyCells } from "./copy-cells.helper";
import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";

/** Giới hạn ghi chú một ô, khớp `SPREADSHEET_MAX_NOTE_LENGTH` phía API. */
export const SPREADSHEET_MAX_NOTE_LENGTH = 1000;

/** Đặt (hoặc xóa khi rỗng) ghi chú của ô; ô không còn gì thì bỏ khỏi `cells`. */
export function setCellNote(
  sheet: SpreadsheetSheet,
  addr: string,
  note: string,
): SpreadsheetSheet {
  const key = addr.toUpperCase();
  const text = note.trim().slice(0, SPREADSHEET_MAX_NOTE_LENGTH);
  const prev = sheet.cells[key];
  if (!text && !prev?.note) return sheet;
  const cells = copyCells(sheet.cells);
  const rest = { ...(prev ?? { raw: "" }) };
  delete rest.note;
  if (text) cells[key] = { ...rest, note: text };
  else if (rest.raw || rest.style) cells[key] = rest;
  else delete cells[key];
  return { ...sheet, cells };
}
