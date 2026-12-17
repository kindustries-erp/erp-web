import type { ReconciliationChange } from "@/v2/core/reconciliation";
import type { GarageReconApiChange } from "./caseReconciliation.type";

const money = (formatMoney: (value: number) => string, raw: string | null) =>
  raw === null || raw === "" ? null : formatMoney(Number(raw));

/** Tóm tắt phiếu sẽ tạo: "Thu 200.000 · Tiền mặt · Tất toán". */
export function createSummary(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
): string {
  const f = change.fields ?? {};
  const head = [f.type, money(formatMoney, f.amount ?? null)]
    .filter(Boolean)
    .join(" ");
  return [head, f.method, f.content].filter(Boolean).join(" · ");
}

/** Đổi thay đổi của API garage sang dạng chung của core đối chiếu. */
export function toReconciliationChange(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
): ReconciliationChange {
  const isAmount = change.field === "amount";
  const label = (raw: string | null) =>
    isAmount ? money(formatMoney, raw) : null;
  return {
    id: change.id,
    kind: change.kind,
    entityCode: change.caseCode,
    linkCode:
      change.kind === "CREATE"
        ? createSummary(change, formatMoney)
        : change.voucherCode,
    field: change.field,
    before: change.before,
    after: change.after,
    current: change.current,
    beforeLabel: label(change.before),
    afterLabel: label(change.after),
    currentLabel: label(change.current),
    conflict: change.conflict,
    selectable: change.kind === "CREATE",
  };
}
