import type { ReconciliationBatch } from "./reconciliation.types";

export type ReconciliationCompareKind =
  | "ADDED"
  | "CHANGED"
  | "REMOVED"
  | "SAME";

/** Một ô (chứng từ + hóa đơn + cột) đã ghi qua đối soát trong khoảng giữa hai lần. */
export interface ReconciliationCompareRow {
  key: string;
  kind: ReconciliationCompareKind;
  entityCode: string;
  linkCode: string | null;
  field: string | null;
  /** Giá trị là số tiền, tính được chênh lệch. */
  money: boolean;
  from: string | null;
  to: string | null;
  fromLabel: string | null;
  toLabel: string | null;
  /** Giữa hai lần có người sửa ô này ngoài đối soát. */
  outsideEdit: boolean;
  edits: { batchId: string }[];
}

export interface ReconciliationComparison {
  from: ReconciliationBatch;
  to: ReconciliationBatch;
  /** Mọi lần đã cộng dồn, cũ trước mới sau, gồm cả hai đầu. */
  batches: ReconciliationBatch[];
  rows: ReconciliationCompareRow[];
}
