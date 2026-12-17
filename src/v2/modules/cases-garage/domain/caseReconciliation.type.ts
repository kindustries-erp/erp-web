import type { ReconciliationChangeKind } from "@/v2/core/reconciliation";

/** Ô điền của dòng phiếu trong file đối chiếu PDV (khóa cột của API). */
export type GarageReconFieldKey =
  | "type"
  | "date"
  | "payer"
  | "partner"
  | "amount"
  | "method"
  | "managementCode"
  | "content"
  | "status"
  | "note";

/** Đích của LINK_ADD: dòng tiền V2 (sao kê, sổ quỹ) cho phiếu có sẵn, hoặc hóa đơn cho PDV. */
export type GarageReconLinkTarget = "MANAGEMENT" | "INVOICE";

/** Thay đổi đối chiếu PDV do API trả (`api/v2/cashflow-garage/reconciliation`). */
export interface GarageReconApiChange {
  id: string;
  kind: Extract<
    ReconciliationChangeKind,
    "CREATE" | "MISMATCH" | "MISSING" | "LINK_ADD"
  >;
  /** LINK_ADD, và dòng hóa đơn MISSING/MISMATCH: gắn vào đâu. */
  target?: GarageReconLinkTarget | null;
  /** Id PDV. */
  groupId: string;
  /** `caseId:voucherId`; CREATE thì null. */
  entityId: string | null;
  /** `invoice`: dòng của sheet Hóa đơn. */
  field: GarageReconFieldKey | "invoice" | null;
  before: string | null;
  after: string | null;
  current: string | null;
  conflict: boolean;
  rowNumber: number | null;
  /** CREATE: mọi ô của dòng mới, đã chuẩn hóa thành chữ. */
  fields: Partial<Record<GarageReconFieldKey, string | null>> | null;
  caseCode: string;
  voucherCode: string | null;
}

export interface GarageReconApiDiff {
  batchId: string;
  changes: GarageReconApiChange[];
  errors: { rowNumber: number; message: string }[];
}

/** Phạm vi file: cả kỳ của chi nhánh, hoặc một PDV. */
export type GarageReconScope =
  | { caseId: string }
  | { dateFrom: string; dateTo: string };
