import type { CellObject, SSF as SSFModule, WorkSheet } from "xlsx";

const pad = (n: number) => String(n).padStart(2, "0");

/** Excel lưu ngày dạng số thứ tự: đổi các ô định dạng ngày sang chữ dd/MM/yyyy (kèm giờ nếu có), giữ nguyên ô số khác. */
export function showExcelDates(sheet: WorkSheet, ssf: typeof SSFModule): void {
  for (const address of Object.keys(sheet)) {
    if (address.startsWith("!")) continue;
    const cell = sheet[address] as CellObject;
    if (cell.t !== "n" || typeof cell.v !== "number") continue;
    // Số nhỏ hơn 1 chỉ có giờ, không có ngày.
    if (!cell.z || cell.v < 1 || !ssf.is_date(String(cell.z))) continue;
    const at = ssf.parse_date_code(cell.v);
    if (!at) continue;
    const time = at.H || at.M || at.S;
    cell.t = "s";
    cell.v =
      `${pad(at.d)}/${pad(at.m)}/${at.y}` +
      (time ? ` ${pad(at.H)}:${pad(at.M)}:${pad(Math.floor(at.S))}` : "");
  }
}
