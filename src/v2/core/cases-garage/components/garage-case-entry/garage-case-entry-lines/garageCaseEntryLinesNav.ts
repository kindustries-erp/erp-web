/** Ô nhập điều hướng được bằng phím mũi tên trong bảng hạng mục. */
const CELL_INPUT =
  "input:not([disabled]):not([readonly]):not([type=checkbox]):not([type=hidden]), textarea:not([disabled]):not([readonly])";

type CellInput = HTMLInputElement | HTMLTextAreaElement;

const inputsOf = (el: Element) =>
  Array.from(el.querySelectorAll<CellInput>(CELL_INPUT));

/** Con trỏ đang ở mép trái/phải (hoặc đang chọn hết chữ) thì mũi tên trái/phải mới chuyển ô. */
function atEdge(input: CellInput, dir: -1 | 1): boolean {
  const { selectionStart: start, selectionEnd: end, value } = input;
  if (start === null || end === null) return true;
  if (start === 0 && end === value.length) return true;
  return dir < 0 ? end === 0 : start === value.length;
}

function focusCell(input: CellInput) {
  input.focus();
  input.select();
}

export interface GarageLineNavKeyEvent {
  key: string;
  target: EventTarget | null;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
}

/**
 * Điều hướng kiểu bảng tính trong bảng hạng mục:
 * - Lên/xuống: sang ô cùng cột ở dòng trên/dưới (bỏ qua khi danh sách gợi ý đang mở).
 * - Trái/phải: sang ô nhập liền kề trong dòng khi con trỏ ở mép ô.
 * Trả về true nếu đã chuyển ô (bên gọi chặn hành vi mặc định).
 */
export function moveGarageLineFocus(event: GarageLineNavKeyEvent): boolean {
  const { target } = event;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return false;
  if (
    !(
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement
    ) ||
    !target.matches(CELL_INPUT)
  )
    return false;
  const cell = target.closest("td");
  const row = target.closest("tr");
  const body = row?.parentElement;
  if (!cell || !row || body?.tagName !== "TBODY") return false;

  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    const dir = event.key === "ArrowLeft" ? -1 : 1;
    if (!atEdge(target, dir)) return false;
    const inputs = inputsOf(row);
    const next = inputs[inputs.indexOf(target) + dir];
    if (!next) return false;
    focusCell(next);
    return true;
  }

  if (event.key === "ArrowUp" || event.key === "ArrowDown") {
    if (target.getAttribute("aria-expanded") === "true") return false;
    const rows = Array.from((body as HTMLTableSectionElement).rows);
    const nextRow =
      rows[rows.indexOf(row) + (event.key === "ArrowUp" ? -1 : 1)];
    const nextCell = nextRow?.cells[cell.cellIndex];
    if (!nextCell) return false;
    const candidates = inputsOf(nextCell);
    const next = candidates[inputsOf(cell).indexOf(target)] ?? candidates[0];
    if (!next) return false;
    focusCell(next);
    return true;
  }
  return false;
}
