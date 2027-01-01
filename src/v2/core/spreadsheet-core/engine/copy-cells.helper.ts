import type { CellRawData } from "../domain/types/spreadsheet.types";

/**
 * Bản sao nông của các ô. Viết bằng vòng lặp vì `{ ...cells }` chậm gấp đôi khi có 200.000 ô (bảng 10.000 dòng), mà mỗi
 * lần gõ một ô đều phải sao.
 */
export function copyCells(
  cells: Record<string, CellRawData>,
): Record<string, CellRawData> {
  const copy: Record<string, CellRawData> = {};
  for (const addr of Object.keys(cells)) copy[addr] = cells[addr];
  return copy;
}
