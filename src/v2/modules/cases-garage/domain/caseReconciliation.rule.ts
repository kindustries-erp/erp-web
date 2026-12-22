import type {
  ReconciliationChange,
  ReconciliationReview,
} from "@/v2/core/reconciliation";
import type {
  GarageReconApiChange,
  GarageReconApiReview,
  GarageReconLinkTarget,
} from "./caseReconciliation.type";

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

/** Gắn chứng từ: "Sao kê NH-001 · PT-01" hoặc "Hóa đơn 1C26TAA 123". */
export function linkSummary(
  change: GarageReconApiChange,
  targetLabel: (target: GarageReconLinkTarget) => string,
): string {
  const head = [change.target ? targetLabel(change.target) : null, change.after]
    .filter(Boolean)
    .join(" ");
  return [head, change.voucherCode].filter(Boolean).join(" · ");
}

function linkCodeOf(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
  targetLabel: (target: GarageReconLinkTarget) => string,
): string | null {
  if (change.kind === "CREATE") return createSummary(change, formatMoney);
  if (change.kind === "LINK_ADD") return linkSummary(change, targetLabel);
  return change.voucherCode;
}

/** Đổi thay đổi của API garage sang dạng chung của core đối chiếu. CREATE và LINK_ADD chọn được. */
export function toReconciliationChange(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
  targetLabel: (target: GarageReconLinkTarget) => string = (t) => t,
): ReconciliationChange {
  const isAmount = change.field === "amount";
  const label = (raw: string | null) =>
    isAmount ? money(formatMoney, raw) : null;
  return {
    id: change.id,
    kind: change.kind,
    entityCode: change.caseCode,
    linkCode: linkCodeOf(change, formatMoney, targetLabel),
    field: change.field,
    before: change.before,
    after: change.after,
    current: change.current,
    beforeLabel: label(change.before),
    afterLabel: label(change.after),
    currentLabel: label(change.current),
    // Có cảnh báo thì badge ghi cảnh báo, không ghi "Xung đột"; vẫn mặc định không chọn.
    conflict: change.warning ? false : change.conflict,
    warning: change.warning?.message ?? null,
    selectable: change.kind === "CREATE" || change.kind === "LINK_ADD",
  };
}

/** Khóa nhóm "Chưa xác định PDV". */
export const GARAGE_RECON_UNRESOLVED_GROUP = "__unresolved";

/** Đổi dữ liệu xem trước của API garage sang dạng chung: nhóm là PDV (biển số, khách, còn phải thu). */
export function toReconciliationReview(
  review: GarageReconApiReview,
): ReconciliationReview {
  const { cases, ...counts } = review.counts;
  return {
    counts: { ...counts, groups: cases },
    groups: review.groups.map((g) => ({
      key: g.caseId ?? GARAGE_RECON_UNRESOLVED_GROUP,
      code: g.caseCode,
      title: g.plate,
      subtitle: g.customer,
      amount: g.outstanding,
      unresolved: g.caseId === null,
      counts: g.counts,
      rows: g.rows,
    })),
  };
}
