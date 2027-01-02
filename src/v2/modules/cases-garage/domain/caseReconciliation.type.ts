import type {
  ReconciliationChangeKind,
  ReconciliationReviewCells,
  ReconciliationReviewMessage,
  ReconciliationReviewStatus,
} from "@/v2/core/reconciliation";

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

/** Đích của các thay đổi gắn, đổi, gỡ chứng từ: dòng tiền V2 (sao kê, sổ quỹ) cho phiếu có sẵn, hoặc hóa đơn cho PDV. */
export type GarageReconLinkTarget = "MANAGEMENT" | "INVOICE";

/** Thay đổi đối chiếu PDV do API trả (`api/v2/cashflow-garage/reconciliation`). */
export interface GarageReconApiChange {
  id: string;
  kind: Extract<
    ReconciliationChangeKind,
    | "CREATE"
    | "MISMATCH"
    | "MISSING"
    | "LINK_ADD"
    | "LINK_CHANGE"
    | "LINK_REMOVE"
  >;
  /** Gắn, đổi, gỡ chứng từ, và dòng hóa đơn MISSING/MISMATCH: gắn vào đâu. */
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
  /** Lô đã ghi: thay đổi này có được ghi không. */
  applied?: boolean;
  /** CREATE: phiếu sẽ tạo; lô làm trên web chỉ có trường này, không có `fields`. */
  draft?: {
    voucherType: "RECEIPT" | "PAYMENT";
    amount: number;
    paymentMethod: string | null;
    paymentContent: string | null;
  } | null;
  /** CREATE: mọi ô của dòng mới, đã chuẩn hóa thành chữ. */
  fields: Partial<Record<GarageReconFieldKey, string | null>> | null;
  caseCode: string;
  voucherCode: string | null;
  /** Áp được nhưng kế toán phải tự quyết (vd. Mã dòng tiền sai: tạo phiếu không gắn sao kê). */
  warning?: { message: string; hint: string } | null;
}

/** Sheet của file đối soát PDV: WORK là "Đối soát"; RECON, INVOICE là hai sheet của file cũ. */
export type GarageReconSheet = "WORK" | "RECON" | "INVOICE";

export interface GarageReconApiReviewRow {
  id: string;
  sheet: GarageReconSheet;
  rowNumber: number | null;
  status: ReconciliationReviewStatus;
  changeIds: string[];
  cells: ReconciliationReviewCells;
  current: ReconciliationReviewCells | null;
  messages: ReconciliationReviewMessage[];
}

/** Toàn bộ dòng file nhóm theo PDV (`caseId` null: chưa xác định PDV). */
export interface GarageReconApiReview {
  groups: {
    caseId: string | null;
    caseCode: string;
    plate: string;
    customer: string;
    outstanding: number | null;
    counts: { error: number; warning: number; change: number };
    rows: GarageReconApiReviewRow[];
  }[];
  counts: {
    cases: number;
    rows: number;
    error: number;
    warning: number;
    create: number;
    link: number;
    mismatch: number;
    missing: number;
    unchanged: number;
  };
}

export interface GarageReconApiDiff {
  batchId: string;
  changes: GarageReconApiChange[];
  errors: {
    rowNumber: number;
    message: string;
    hint?: string | null;
    sheet?: GarageReconSheet;
  }[];
  review?: GarageReconApiReview;
}

/** Phạm vi file: cả kỳ của chi nhánh, hoặc một PDV. */
export type GarageReconScope =
  | { caseId: string }
  | { dateFrom: string; dateTo: string };
