import type { ReconciliationChange } from "../types/reconciliation.types";
import type {
  ReconciliationRelinkKind,
  ReconciliationReview,
  ReconciliationReviewRow,
  ReconciliationReviewStatus,
  ReconciliationReviewTab,
} from "../types/reconciliationReview.types";
import { isSelectable } from "./reconciliationChange.rule";

export const RECONCILIATION_REVIEW_TABS: ReconciliationReviewTab[] = [
  "all",
  "error",
  "warning",
  "change",
  "unchanged",
];

const SELECTABLE: ReadonlySet<ReconciliationReviewStatus> = new Set([
  "CREATE",
  "LINK",
  "WARNING",
]);
const CHANGED: ReadonlySet<ReconciliationReviewStatus> = new Set([
  "CREATE",
  "LINK",
  "MISMATCH",
  "MISSING",
]);

export const reviewRowSelectable = (row: ReconciliationReviewRow): boolean =>
  SELECTABLE.has(row.status) && row.changeIds.length > 0;

const inTab = (row: ReconciliationReviewRow, tab: ReconciliationReviewTab) => {
  if (tab === "all") return true;
  if (tab === "error") return row.status === "ERROR";
  if (tab === "warning") return row.status === "WARNING";
  if (tab === "change") return CHANGED.has(row.status);
  return row.status === "UNCHANGED";
};

/** Giữ dòng thuộc tab; bỏ nhóm không còn dòng nào. */
export function filterReview(
  review: ReconciliationReview,
  tab: ReconciliationReviewTab,
): ReconciliationReview["groups"] {
  if (tab === "all") return review.groups;
  return review.groups
    .map((g) => ({ ...g, rows: g.rows.filter((r) => inTab(r, tab)) }))
    .filter((g) => g.rows.length > 0);
}

export const allReviewRows = (review: ReconciliationReview) =>
  review.groups.flatMap((g) => g.rows);

export function reviewTabCounts(
  review: ReconciliationReview,
): Record<ReconciliationReviewTab, number> {
  const rows = allReviewRows(review);
  return Object.fromEntries(
    RECONCILIATION_REVIEW_TABS.map((t) => [
      t,
      rows.filter((r) => inTab(r, t)).length,
    ]),
  ) as Record<ReconciliationReviewTab, number>;
}

/** Dòng đổi hoặc gỡ chứng từ đã gắn: loại việc để ghi đúng trạng thái; dòng chỉ gắn mới thì không có. */
export function reviewRelinkKind(
  row: ReconciliationReviewRow,
  changes: ReconciliationChange[],
): ReconciliationRelinkKind | undefined {
  const ids = new Set(row.changeIds);
  const kinds = new Set(
    changes
      .filter((c) => ids.has(c.id) && c.kind.startsWith("LINK_"))
      .map((c) => c.kind),
  );
  if (!kinds.has("LINK_CHANGE") && !kinds.has("LINK_REMOVE")) return undefined;
  if (kinds.size > 1) return "LINK_MIXED";
  return kinds.has("LINK_REMOVE") ? "LINK_REMOVE" : "LINK_CHANGE";
}

/** Nhóm có lỗi, cảnh báo, hoặc có đổi, gỡ chứng từ đã gắn thì mở sẵn. */
export const defaultExpandedGroups = (
  review: ReconciliationReview,
  changes: ReconciliationChange[] = [],
): string[] =>
  review.groups
    .filter(
      (g) =>
        g.counts.error > 0 ||
        g.counts.warning > 0 ||
        g.rows.some((r) => reviewRelinkKind(r, changes)),
    )
    .map((g) => g.key);

/** Id thay đổi chọn được của các dòng đã chọn (bỏ phần chỉ xem, vd. lệch ô). */
export function rowsToChangeIds(
  review: ReconciliationReview,
  rowIds: string[],
  changes: ReconciliationChange[],
): string[] {
  const allowed = new Set(changes.filter(isSelectable).map((c) => c.id));
  const picked = new Set(rowIds);
  const ids = allReviewRows(review)
    .filter((r) => picked.has(r.id) && reviewRowSelectable(r))
    .flatMap((r) => r.changeIds)
    .filter((id) => allowed.has(id));
  return [...new Set(ids)];
}

/** Dòng nào đang chọn, suy từ các thay đổi đang chọn. */
export function selectedRowIds(
  review: ReconciliationReview,
  changeIds: string[],
): string[] {
  const chosen = new Set(changeIds);
  return allReviewRows(review)
    .filter(
      (r) => reviewRowSelectable(r) && r.changeIds.some((id) => chosen.has(id)),
    )
    .map((r) => r.id);
}
