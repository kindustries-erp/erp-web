import type { ReconciliationChange } from "../types/reconciliation.types";

export const isSelectable = (change: ReconciliationChange): boolean =>
  change.selectable !== false;

/** Mặc định chọn mọi thay đổi chọn được, không xung đột và không có cảnh báo. */
export const defaultSelection = (changes: ReconciliationChange[]): string[] =>
  changes
    .filter((c) => isSelectable(c) && !c.conflict && !c.warning)
    .map((c) => c.id);

/** Bỏ các mục chỉ để xem khỏi danh sách chọn. */
export const keepSelectable = (
  changes: ReconciliationChange[],
  ids: string[],
): string[] => {
  const allowed = new Set(changes.filter(isSelectable).map((c) => c.id));
  return ids.filter((id) => allowed.has(id));
};

const LINK_KINDS = new Set(["LINK_ADD", "LINK_CHANGE", "LINK_REMOVE"]);

export const countConflicts = (
  changes: ReconciliationChange[],
  selected: string[],
): number =>
  changes.filter((c) => c.conflict && selected.includes(c.id)).length;

export const countWarnings = (
  changes: ReconciliationChange[],
  selected: string[],
): number => changes.filter((c) => c.warning && selected.includes(c.id)).length;

export type ReconciliationValueSlot = "before" | "current" | "after";

/** Chữ hiển thị: ưu tiên nhãn; số tiền định dạng; rỗng trả `null`. */
export function changeValue(
  change: ReconciliationChange,
  slot: ReconciliationValueSlot,
  formatMoney: (value: number) => string,
): string | null {
  const raw = change[slot];
  const label = change[`${slot}Label`];
  // Cấn trừ không có nhãn là số tiền; gắn chứng từ thì nhãn là mã.
  if (label == null && LINK_KINDS.has(change.kind)) {
    return formatMoney(Number(raw ?? 0));
  }
  return label ?? raw;
}
