import type {
  ReconciliationChange,
  ReconciliationReview,
} from "@/v2/core/reconciliation";
import type {
  GarageReconApiChange,
  GarageReconApiReview,
  GarageReconLinkTarget,
} from "./caseReconciliation.type";

const isLinkKind = (kind: GarageReconApiChange["kind"]) =>
  kind.startsWith("LINK_");

const money = (formatMoney: (value: number) => string, raw: string | null) =>
  raw === null || raw === "" ? null : formatMoney(Number(raw));

const draftFields = (
  draft: GarageReconApiChange["draft"],
): NonNullable<GarageReconApiChange["fields"]> =>
  draft
    ? {
        type: draft.voucherType === "RECEIPT" ? "Thu" : "Chi",
        amount: String(draft.amount),
        method: draft.paymentMethod,
        content: draft.paymentContent,
      }
    : {};

/** Tóm tắt phiếu sẽ tạo: "Thu 200.000 · Tiền mặt · Tất toán". */
export function createSummary(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
): string {
  const f = change.fields ?? draftFields(change.draft);
  const head = [f.type, money(formatMoney, f.amount ?? null)]
    .filter(Boolean)
    .join(" ");
  return [head, f.method, f.content].filter(Boolean).join(" · ");
}

/** "Sao kê NH-001 · PT-01", "Hóa đơn 1C26TAA 123"; đổi thì "Sao kê NH-001 → NH-002"; gỡ thì ghi mã bị gỡ. */
export function linkSummary(
  change: GarageReconApiChange,
  targetLabel: (target: GarageReconLinkTarget) => string,
): string {
  const codes =
    change.kind === "LINK_CHANGE"
      ? `${change.before} → ${change.after}`
      : (change.after ?? change.before);
  const head = [change.target ? targetLabel(change.target) : null, codes]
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
  if (isLinkKind(change.kind)) return linkSummary(change, targetLabel);
  return change.voucherCode;
}

/** Đổi thay đổi của API garage sang dạng chung của core đối chiếu. Tạo phiếu và gắn, đổi, gỡ chứng từ chọn được. */
export function toReconciliationChange(
  change: GarageReconApiChange,
  formatMoney: (value: number) => string,
  targetLabel: (target: GarageReconLinkTarget) => string = (t) => t,
): ReconciliationChange {
  const isAmount = change.field === "amount";
  const label = (raw: string | null) =>
    isAmount
      ? money(formatMoney, raw)
      : isLinkKind(change.kind)
        ? (raw ?? "")
        : null;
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
    selectable: change.kind === "CREATE" || isLinkKind(change.kind),
  };
}

/**
 * Thay đổi của một lô đã ghi, để xem lại. Lô hoàn tác của garage lưu nguyên thay đổi gốc nên đảo chiều;
 * tạo phiếu thì giá trị là số tiền của phiếu.
 */
export function toReconciliationBatchChange(
  change: GarageReconApiChange,
  reverted: boolean,
  formatMoney: (value: number) => string,
  targetLabel: (target: GarageReconLinkTarget) => string,
): ReconciliationChange {
  const view = toReconciliationChange(change, formatMoney, targetLabel);
  const amount = change.fields?.amount ?? change.draft?.amount;
  const after =
    change.kind === "CREATE" && amount != null
      ? formatMoney(Number(amount))
      : (view.afterLabel ?? view.after);
  const before = view.currentLabel ?? view.current;
  const [from, to] = reverted ? [after, before] : [before, after];
  // Gắn chứng từ: nhãn rỗng nghĩa là chưa có mã; không có nhãn thì core hiểu là số tiền.
  const none = isLinkKind(change.kind) ? "" : null;
  return {
    ...view,
    before: from || null,
    beforeLabel: from || none,
    current: from || null,
    currentLabel: from || none,
    after: to || null,
    afterLabel: to || none,
    applied: change.applied,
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
