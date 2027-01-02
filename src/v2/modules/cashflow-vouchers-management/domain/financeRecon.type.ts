import type {
  ReconciliationUiState,
  SetReconciliationUi,
  SheetGridRow,
} from "@/v2/core/reconciliation";
import type { CashflowSourceType } from "../api/dtos/cashflowManagement.dto";

export type FinanceReconDirection = "IN" | "OUT";

export const FINANCE_RECON_FIELDS = [
  "partnerId",
  "purpose",
  "branchIds",
  "note",
] as const;
export type FinanceReconField = (typeof FINANCE_RECON_FIELDS)[number];

/** Một dòng tiền và một hóa đơn; số tiền 0 là gỡ. Hai sheet điền đọc chung danh sách này. */
export interface FinanceReconLinkDraft {
  id: string;
  kind: "LINK";
  sourceId: string;
  invoiceId: string;
  amount: number;
  note?: string | null;
}
export interface FinanceReconFieldDraft {
  id: string;
  kind: "FIELD";
  sourceId: string;
  field: FinanceReconField;
  value: string | null;
}
/** Ô của hóa đơn sửa được. Tên khác ô của dòng tiền để nháp tự cho biết sửa chứng từ nào. */
export const FINANCE_RECON_INVOICE_FIELDS = [
  "invoicePurpose",
  "invoiceNote",
] as const;
export type FinanceReconInvoiceField =
  (typeof FINANCE_RECON_INVOICE_FIELDS)[number];
export interface FinanceReconInvoiceDraft {
  id: string;
  kind: "INVOICE";
  invoiceId: string;
  field: FinanceReconInvoiceField;
  value: string | null;
}
/** Ghi chú riêng của người đối soát, không ghi vào hệ thống. */
export interface FinanceReconMemoDraft {
  id: string;
  kind: "MEMO";
  text: string;
}
export type FinanceReconDraftRow =
  | FinanceReconLinkDraft
  | FinanceReconFieldDraft
  | FinanceReconInvoiceDraft
  | FinanceReconMemoDraft;

export interface FinanceReconSource {
  id: string;
  code: string;
  date: string;
  description: string;
  counterparty: string;
  direction: FinanceReconDirection;
  amount: number;
  account: string;
  partnerId: string | null;
  purpose: string | null;
  branchIds: string[];
  note: string | null;
  /** Khoản vay ngân hàng: không cấn hóa đơn được. */
  loan: boolean;
}

export interface FinanceReconInvoice {
  id: string;
  code: string;
  invoiceNo: string;
  date: string;
  /** Chiều tiền: hóa đơn ra ứng với tiền thu (IN). */
  direction: FinanceReconDirection;
  party: string;
  taxCode: string;
  partnerId: string | null;
  total: number;
  /** Số còn phải cấn theo hệ thống, sau mọi khoản đã cấn. */
  open: number;
  /** Đã cấn bằng dòng tiền không nằm trong phiên. */
  elsewhere: number;
  /** `false`: hóa đơn điều chỉnh chờ ghép, chưa cấn được. */
  usable: boolean;
  /** Mục đích (id danh mục hóa đơn) và ghi chú của hóa đơn. */
  purposeId: string | null;
  note: string | null;
}

export interface FinanceReconPair {
  sourceId: string;
  invoiceId: string;
  amount: number;
  note: string | null;
  /** Phiếu dịch vụ tạo cặp này: chỉ sửa ở đối soát garage. */
  garage: { caseId: string; caseCode: string } | null;
}

export type FinanceReconReason = "AMOUNT" | "PARTNER" | "NAME" | "INVOICE_NO";
export interface FinanceReconSuggestion {
  sourceId: string;
  invoiceId: string;
  amount: number;
  reasons: FinanceReconReason[];
  strong: boolean;
}

export interface FinanceReconOption {
  id: string;
  label: string;
}
export interface FinanceReconPurpose extends FinanceReconOption {
  directions: FinanceReconDirection[];
  classification: string;
  noInvoice: boolean;
}

export interface FinanceReconScope {
  sourceType: CashflowSourceType;
  dateFrom: string;
  dateTo: string;
}

export interface FinanceReconView extends FinanceReconScope {
  id: string;
  version: number;
  at: string;
  documents: { from: string; to: string };
  sources: FinanceReconSource[];
  invoices: FinanceReconInvoice[];
  pairs: FinanceReconPair[];
  suggestions: FinanceReconSuggestion[];
  partners: FinanceReconOption[];
  branches: FinanceReconOption[];
  purposes: FinanceReconPurpose[];
  draft: FinanceReconDraftRow[];
  /** Mục nháp mà hệ thống đã đổi bên dưới. */
  moved: string[];
}

export interface FinanceReconSession extends FinanceReconScope {
  id: string;
  filled: number;
  savedAt: string;
}

/** Theo sao kê, Theo hóa đơn, Hóa đơn ra, Hóa đơn vào, Sao kê. */
export type FinanceReconSheetKey =
  | "statement"
  | "invoice"
  | "out"
  | "in"
  | "bank";
export type FinanceReconFillSheet = "statement" | "invoice";
export const FINANCE_RECON_FILL_SHEETS: FinanceReconSheetKey[] = [
  "statement",
  "invoice",
];
export const isFinanceFillSheet = (
  sheet: FinanceReconSheetKey,
): sheet is FinanceReconFillSheet =>
  sheet === "statement" || sheet === "invoice";

export type FinanceReconVerdict =
  | "done"
  | "partial"
  | "noInvoice"
  | "noMoney"
  | "over"
  | "exempt"
  | "pending";

/** Cặp đang có hiệu lực sau khi đè nháp. */
export interface FinanceReconLivePair extends FinanceReconPair {
  /** Bản đã ghi; `null` là cặp mới trong nháp. */
  saved: FinanceReconPair | null;
}

export interface FinanceReconRecord extends SheetGridRow {
  sheet: FinanceReconSheetKey;
  direction: FinanceReconDirection;
  verdict?: FinanceReconVerdict;
  sourceId?: string;
  invoiceId?: string;
  pair?: FinanceReconLivePair;
  /** Hàng đầu của dòng tiền hoặc hóa đơn; hàng sau chỉ mang cặp cấn trừ. */
  first: boolean;
  suggestion?: FinanceReconSuggestion;
}

export type FinanceReconUiState = ReconciliationUiState<FinanceReconSheetKey>;
export type SetFinanceReconUi = SetReconciliationUi<FinanceReconSheetKey>;
