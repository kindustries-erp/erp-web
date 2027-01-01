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
  cells: Partial<Record<GarageReconDraftKey, string | number>>;
}

export interface GarageReconWebView {
  id: string;
  version: number;
  dateFrom: string | null;
  dateTo: string | null;
  snapshotAt: string;
  access: { invoices: boolean; bank: boolean; cash: boolean };
  sheets: GarageReconWebSheet[];
  /** Song song với hàng của sheet Đối soát. */
  rowIds: string[];
  draft: GarageReconDraftRow[];
  /** Hàng nháp phải chuyển thành hàng thêm vì khoản cũ không còn chỗ. */
  moved: string[];
  options: { categories: string[]; methods: string[]; stockParties: string[] };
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
