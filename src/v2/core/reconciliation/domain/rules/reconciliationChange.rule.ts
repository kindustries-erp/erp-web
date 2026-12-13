import type { ReconciliationChange } from "../types/reconciliation.types";

/** Mặc định chọn mọi thay đổi không xung đột. */
export const defaultSelection = (changes: ReconciliationChange[]): string[] =>
  changes.filter((c) => !c.conflict).map((c) => c.id);

export const countConflicts = (
  changes: ReconciliationChange[],
  selected: string[],
): number =>
  changes.filter((c) => c.conflict && selected.includes(c.id)).length;

export type ReconciliationValueSlot = "before" | "current" | "after";

/** Chữ hiển thị: ưu tiên nhãn; số tiền định dạng; rỗng trả `null`. */
export function changeValue(
  change: ReconciliationChange,
  slot: ReconciliationValueSlot,
  formatMoney: (value: number) => string,
): string | null {
  const raw = change[slot];
  if (change.kind !== "FIELD") return formatMoney(Number(raw ?? 0));
  return change[`${slot}Label`] ?? raw;
}
