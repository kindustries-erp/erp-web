import type {
  ReconciliationUiState,
  SetReconciliationUi,
} from "@/v2/core/reconciliation";

/** Sáu sheet của phiên đối soát web, cùng cột và số với file Excel. */
export type GarageReconSheetKey =
  | "work"
  | "info"
  | "cash"
  | "out"
  | "in"
  | "bank";

export type GarageReconCellValue = string | number | null;
export type GarageReconCells = Record<string, GarageReconCellValue>;

export interface GarageReconWebColumn {
  key: string;
  header: string;
  /** Độ rộng theo ký tự như Excel. */
  width: number;
  format: "money" | "percent" | "date" | "int" | "text";
  tone?: "total" | "calc" | "fill";
  sum?: boolean;
  hidden?: boolean;
}

export interface GarageReconWebSheet {
  key: GarageReconSheetKey;
  label: string;
  columns: GarageReconWebColumn[];
  rows: GarageReconCells[];
}

/** Ô điền được và được lưu nháp. Mã thu chi có sẵn chỉ xem, như file Excel. */
export const GARAGE_RECON_DRAFT_KEYS = [
  "newDate",
  "newAmount",
  "newMethod",
  "statementCode",
  "invoiceCode",
  "note",
  "memo",
] as const;
export type GarageReconDraftKey = (typeof GARAGE_RECON_DRAFT_KEYS)[number];

/** Mã đang gắn lúc người dùng đổi hoặc gỡ; máy chủ so lại để không đè lên thay đổi của người khác. */
export const GARAGE_RECON_FROM_KEYS = {
  statementCode: "statementFrom",
  invoiceCode: "invoiceFrom",
} as const;
export type GarageReconLinkKey = keyof typeof GARAGE_RECON_FROM_KEYS;
type GarageReconFromKey = (typeof GARAGE_RECON_FROM_KEYS)[GarageReconLinkKey];
/** Ô nháp khi gỡ chứng từ đã gắn. */
export const GARAGE_RECON_CLEAR = "__CLEAR__";

/** Ghi chú riêng của người điền: lưu nháp, không đi vào phiếu nào. */
export const GARAGE_RECON_MEMO_KEY = "memo";

/** Ba cột định danh, chỉ điền được ở hàng thêm. */
export const GARAGE_RECON_IDENTITY_KEYS = [
  "caseCode",
  "category",
  "party",
] as const;
export type GarageReconIdentityKey =
  (typeof GARAGE_RECON_IDENTITY_KEYS)[number];

export interface GarageReconDraftRow {
  /** Khóa hàng có sẵn, hoặc `new:<uuid>` của hàng thêm. */
  id: string;
  caseCode: string;
  category: string;
  party: string;
  cells: Partial<
    Record<GarageReconDraftKey | GarageReconFromKey, string | number>
  >;
}

export interface GarageReconWebView {
  id: string;
  version: number;
  dateFrom: string | null;
  dateTo: string | null;
  snapshotAt: string;
  /** Khoảng ngày của hóa đơn và sao kê, rộng hơn kỳ; đối soát riêng phiếu thì `null`. */
  documents: { from: string; to: string } | null;
  access: { invoices: boolean; bank: boolean; cash: boolean };
  sheets: GarageReconWebSheet[];
  /** Song song với hàng của sheet Đối soát. */
  rowIds: string[];
  draft: GarageReconDraftRow[];
  /** Hàng nháp phải chuyển thành hàng thêm vì khoản cũ không còn chỗ. */
  moved: string[];
  options: { categories: string[]; methods: string[]; stockParties: string[] };
}

export type GarageReconUiState = ReconciliationUiState<GarageReconSheetKey>;
export type SetGarageReconUi = SetReconciliationUi<GarageReconSheetKey>;

/** Một phiên còn đang điền dở, để mở lại từ drawer. */
export interface GarageReconWebSession {
  id: string;
  dateFrom: string | null;
  dateTo: string | null;
  caseIds: string[];
  caseCodes: string[];
  /** Số hàng đã điền. */
  filled: number;
  savedAt: string;
}

/** Một hàng trên lưới sau khi ghép nháp và tính lại. */
export interface GarageReconRecord {
  id: string;
  cells: GarageReconCells;
  /** Ô máy chủ trả về, chưa có nháp. */
  base: GarageReconCells;
  added: boolean;
  /** Kết luận của cả hạng mục (hàng sau trong nhóm để trống Kết luận). */
  groupVerdict: string;
}

export type GarageReconComputed = Partial<
  Record<GarageReconSheetKey, GarageReconRecord[]>
>;
