/**
 * DTO đồng bộ / nhập hóa đơn theo route V2 `/api/v2/einvoice-sync-finance/...`
 * và tải ZIP file gốc theo route `/api/v2/invoices/files/zip`.
 */
export type InvoiceSyncDirection = "IN" | "OUT";

export type InvoiceSyncStage =
  | "session"
  | "list"
  | "store"
  | "detail"
  | "xml"
  | "related"
  | "hooks"
  | "import"
  | "pdf"
  | "done";

export type InvoiceSyncLevel = "info" | "success" | "warn" | "error";

/** Sự kiện SSE `runs/stream` (kênh chung, lọc theo `runId`, bỏ trùng theo `seq`). */
export interface InvoiceSyncEventDto {
  processId: string;
  type: string;
  total: number;
  current: number;
  message: string;
  completed: boolean;
  currentItem?: string;
  runId?: string;
  stage?: InvoiceSyncStage;
  level?: InvoiceSyncLevel;
  invoiceId?: string;
  direction?: string;
  /** Số thứ tự dòng trong lượt, tăng dần; trùng với `seq` của `runs/:id/lines`. */
  seq?: number;
  kind?: string;
  trigger?: "manual" | "cron" | "hook";
  startedBy?: string | null;
  /** ISO time server phát sự kiện. */
  at?: string;
}

export interface PortalSyncRequest {
  direction: InvoiceSyncDirection;
  dateFrom: string;
  dateTo: string;
  runId: string;
}

export interface PortalSyncResultDto {
  totalItemsFetched: number;
  totalFromPortal: number;
  pagesFetched: number;
  imported: number;
  skipped: number;
  direction: InvoiceSyncDirection;
  errors: string[];
  failedSegments?: string[];
  xmlDownloadQueued: number;
  note?: string;
  runId?: string;
}

export interface BulkXmlResultDto {
  message: string;
  count: number;
  runId?: string;
}

export interface PortalConfigDto {
  hasToken: boolean;
  hasCookies: boolean;
  username: string;
  hasPassword: boolean;
}

export interface PortalCaptchaDto {
  /** SVG captcha. */
  content: string;
  key: string;
}

export interface PortalLoginRequest {
  username: string;
  password?: string;
  cvalue: string;
  ckey: string;
}

export interface PortalLoginResultDto {
  success: boolean;
  hasToken: boolean;
  message: string;
}

export interface OriginalPdfSyncRequest {
  direction: InvoiceSyncDirection;
  dateFrom: string;
  dateTo: string;
  /** Thử lại cả hóa đơn đã tải lỗi trước đó. */
  includeFailed: boolean;
  /** `runId` do client tạo để nghe SSE ngay từ dòng đầu. */
  runId: string;
}

export interface OriginalPdfSyncStartDto {
  runId: string;
  /** Số hóa đơn sẽ tải; 0 thì lượt kết thúc ngay. */
  total: number;
}

export interface XmlImportItemDto {
  filename: string;
  reason: string;
}

export interface XmlImportSkippedDto {
  filename: string;
  invoiceNo: string;
  sellerName: string | null;
  sellerTaxCode: string | null;
  reason: "DUPLICATE";
}

export interface XmlImportPdfAttachedDto {
  filename: string;
  invoiceNo: string;
  invoiceId: string;
  serialNo: string | null;
  sellerName: string | null;
  totalAmount: string | null;
}

export interface XmlImportResultDto {
  importId: string;
  runId: string;
  direction: InvoiceSyncDirection;
  total: number;
  created: number;
  skipped: XmlImportSkippedDto[];
  errors: XmlImportItemDto[];
  pdfAttached: XmlImportPdfAttachedDto[];
  pdfOrphans: XmlImportItemDto[];
  /** PDF ghép được nhưng bỏ qua vì hóa đơn đã có PDF (API cũ không trả trường này). */
  pdfSkipped?: XmlImportPdfSkippedDto[];
}

export interface XmlImportPdfSkippedDto {
  filename: string;
  invoiceNo: string;
  invoiceId: string;
  reason: "HAS_PDF";
}

export type InvoiceFileType = "pdf" | "xml";

/** Body của route ZIP: theo `ids`, hoặc theo chiều và khoảng ngày (yyyy-MM-dd). */
export interface InvoiceFilesZipRequest {
  types: InvoiceFileType[];
  ids?: string[];
  direction?: InvoiceSyncDirection;
  date_from?: string;
  date_to?: string;
}

export interface InvoiceFilesZipPreviewDto {
  invoiceCount: number;
  /** Số hóa đơn tối đa mỗi lần tải */
  limit: number;
  overLimit: boolean;
  invoicesWithFiles: number;
  fileCount: number;
  /** Tổng dung lượng trong kho của các file đã biết cỡ; XML dạng gói .zip sẽ nhỏ hơn khi tải */
  knownBytes: number;
  unknownSizeCount: number;
}
