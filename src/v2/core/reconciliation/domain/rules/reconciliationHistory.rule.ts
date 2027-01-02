import type { ReconciliationBatch } from "../types/reconciliation.types";

/** Khóa nhãn trạng thái lịch sử: theo loại lô và trạng thái (dòng hoàn tác không hiện "Đã áp dụng"). */
export type ReconciliationHistoryStatusKey =
  | "exported"
  | "pending"
  | "applied"
  | "reverted"
  | "discarded"
  | "revertRecord";

const UPLOAD_STATUS: Record<
  ReconciliationBatch["status"],
  ReconciliationHistoryStatusKey
> = {
  EXPORTED: "exported",
  PREVIEWED: "pending",
  APPLIED: "applied",
  REVERTED: "reverted",
  DISCARDED: "discarded",
};

export function historyStatusKey(
  batch: Pick<ReconciliationBatch, "kind" | "status">,
): ReconciliationHistoryStatusKey {
  if (batch.kind === "EXPORT") return "exported";
  if (batch.kind === "REVERT") return "revertRecord";
  return UPLOAD_STATUS[batch.status];
}

const wasApplied = (batch: ReconciliationBatch) =>
  batch.kind === "UPLOAD" &&
  (batch.status === "APPLIED" || batch.status === "REVERTED");

/** "đã áp/tổng" cho lô đã áp (khi module trả số đã áp); còn lại chỉ tổng thay đổi. */
export function historyChangeText(batch: ReconciliationBatch): string {
  return wasApplied(batch) && batch.appliedCount !== undefined
    ? `${batch.appliedCount}/${batch.changeCount}`
    : String(batch.changeCount);
}

/** Lúc ghi; lô chưa ghi thì lúc tạo. */
export const batchTime = (
  batch: Pick<ReconciliationBatch, "appliedAt" | "createdAt">,
): string =>
  new Date(batch.appliedAt ?? batch.createdAt).toLocaleString("vi-VN");

/** Lô có danh sách thay đổi để xem lại. */
export const canViewBatch = (batch: ReconciliationBatch) =>
  batch.kind !== "EXPORT" && batch.changeCount > 0;

/** Lần đã ghi vào hệ thống, kể cả lần hoàn tác. */
export const canCompareBatch = (batch: ReconciliationBatch) =>
  batch.kind !== "EXPORT" &&
  (batch.status === "APPLIED" || batch.status === "REVERTED");

export const canDiscardBatch = (batch: ReconciliationBatch) =>
  batch.kind === "UPLOAD" && batch.status === "PREVIEWED";

export const canDownloadResult = (batch: ReconciliationBatch) =>
  wasApplied(batch) && batch.hasResultFile !== false;
