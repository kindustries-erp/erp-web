import type {
  ReconciliationCompareKind,
  ReconciliationCompareRow,
} from "../types/reconciliationCompare.types";

/** Hóa đơn chỉ liên kết, không có số tiền cấn (giá trị do API trả). */
export const RECONCILIATION_LINKED = "LINKED";

export const RECONCILIATION_COMPARE_TABS = [
  "DIFF",
  "ADDED",
  "CHANGED",
  "REMOVED",
  "SAME",
  "ALL",
] as const;
export type ReconciliationCompareTab =
  (typeof RECONCILIATION_COMPARE_TABS)[number];

export function filterCompareRows(
  rows: ReconciliationCompareRow[],
  tab: ReconciliationCompareTab,
): ReconciliationCompareRow[] {
  if (tab === "ALL") return rows;
  if (tab === "DIFF") return rows.filter((r) => r.kind !== "SAME");
  return rows.filter((r) => r.kind === (tab as ReconciliationCompareKind));
}

/** Số tiền sau lần mới trừ sau lần cũ; không phải tiền thì `null`. */
export const compareDifference = (
  row: ReconciliationCompareRow,
): number | null =>
  row.money ? Number(row.to ?? 0) - Number(row.from ?? 0) : null;

/** Chữ hiển thị của một đầu; `null` là trống. */
export function compareValue(
  row: ReconciliationCompareRow,
  side: "from" | "to",
  formatMoney: (value: number) => string,
  linkedText: string,
): string | null {
  const raw = row[side];
  if (raw === null) return null;
  if (raw === RECONCILIATION_LINKED) return linkedText;
  return row.money ? formatMoney(Number(raw)) : (row[`${side}Label`] ?? raw);
}
