import type { SuggestedAccounting } from "@/v2/core/posting-rules";
import type { InvoicePurposeGroup } from "./rules/invoicePurpose.rule";
import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

export type InvoiceDirection = "IN" | "OUT";
export type TaxTab = "all" | "new" | "replacement" | "adjustment";

/** Mục trong popover "Bộ lọc" của danh sách: loại hóa đơn thuế hoặc tình trạng PDF gốc */
export type InvoiceListFilter = TaxTab | "pdf-available" | "pdf-missing";

/** Trạng thái PDF theo file thật, API tính (`pdfStatus` của `GET /api/v2/invoices`) */
export type InvoicePdfStatus = "AVAILABLE" | "FAILED" | "MISSING";
export type PostingStatus = "POSTED" | "PENDING" | "UNPOSTED";
export type InvoiceView = "overview" | "audit" | "tax";
export type InvoiceDetailMode = "view" | "edit";
export type InvoiceDetailTabKey =
  | "info"
  | "items"
  | "partner"
  | "partnerLines"
  | "partnerDebt"
  | "documents"
  | "netoff"
  | "accounting"
  | "history";

/** Ô tiền của dòng hàng do hệ thống tính vì hóa đơn gốc không ghi. */
export type InvoiceComputedField = "unitPrice" | "vatAmount" | "totalAmount";

export type InvoiceLineKind =
  | "GOODS"
  | "PROMOTION"
  | "DISCOUNT"
  | "NOTE"
  | "TRANSPORT";

/** REPLACES/ADJUSTS: hóa đơn này thay thế/điều chỉnh HĐ kia; *_BY là chiều ngược lại. */
export type InvoiceRelationRole =
  | "REPLACES"
  | "ADJUSTS"
  | "REPLACED_BY"
  | "ADJUSTED_BY";

export interface InvoiceRelation {
  role: InvoiceRelationRole;
  /** Không có `id` = hóa đơn kia chưa có trong hệ thống */
  id?: string;
  invoiceNo: string;
  serialNo?: string | null;
  invoiceDate?: string | null;
  totalAmount?: number | null;
  taxInvoiceStatus?: number | null;
  /** Id lần ghép điều chỉnh; không có = hóa đơn điều chỉnh này chưa được ghép */
  matchId?: string;
}

export interface InvoiceBranchRef {
  id: string;
  code: string;
  name: string;
}

export interface InvoiceAttachmentRef {
  id: string;
  fileName?: string;
  fileKey?: string;
  mimeType?: string;
}

/** Một dòng hàng trên hóa đơn, đã ép kiểu số. `vatRate` dạng thập phân (0.08) hoặc phần trăm (8). */
export interface InvoiceLineItem {
  id: string;
  lineNo: number | null;
  itemCode: string | null;
  description: string;
  unit: string | null;
  quantity: number | null;
  unitPrice: number | null;
  /** Tiền trước thuế của dòng */
  preVatAmount: number;
  discountAmount: number;
  vatRate: number | null;
  /** Nhãn thuế suất gốc khi không phải số (KCT, KKKNT...) */
  vatRateLabel?: string | null;
  vatAmount: number;
  totalAmount: number;
  lineKind?: InvoiceLineKind | null;
  computedFields: InvoiceComputedField[];
}

/** Dòng hàng trong bảng kê của nhiều hóa đơn; tiền của dòng chiết khấu là số âm. */
export interface InvoicePartnerLine extends InvoiceLineItem {
  invoiceId: string;
  invoiceNo: string;
  serialNo: string;
  invoiceDate: string;
  /** `false` = hóa đơn bị thay thế hoặc đã hủy, không cộng vào tổng */
  isCounted: boolean;
  /** Bán ra là người mua, mua vào là người bán */
  partner?: string;
  taxCode?: string;
  taxInvoiceStatus?: number | null;
  branchIds?: string[];
  branches?: InvoiceBranchRef[];
}

export interface InvoiceRow {
  id: string;
  categoryId?: string | null;
  categoryCode?: string | null;
  categoryName?: string | null;
  /** Phân loại, suy từ tài khoản của mục đích (`categoryId`). */
  categoryGroup?: InvoicePurposeGroup | null;
  suggestedAccounting?: SuggestedAccounting | null;
  direction: InvoiceDirection;
  invoiceNo: string;
  serialNo: string;
  /** yyyy-MM-dd */
  invoiceDate: string;
  partner: string;
  taxCode: string;
  taxTab: Exclude<TaxTab, "all">;
  branchId: string;
  /** Mọi chi nhánh của hóa đơn (branch_ids), có thể nhiều hơn một */
  branchIds?: string[];
  /** Chi nhánh đã resolve từ API (`/api/v2/invoices`) */
  branches?: InvoiceBranchRef[];
  preVat: number;
  vat: number;
  total: number;
  paid: number;
  posting: PostingStatus;
  note: string;
  // Các trường bổ sung từ API thật
  status?: string | null;
  sellerName?: string | null;
  sellerTaxCode?: string | null;
  sellerAddress?: string | null;
  sellerBank?: string | null;
  buyerName?: string | null;
  buyerPersonalName?: string | null;
  buyerTaxCode?: string | null;
  buyerCccd?: string | null;
  buyerAddress?: string | null;
  taxInvoiceStatus?: number | string | null;
  relatedInvoiceNo?: string | null;
  relatedSerialNo?: string | null;
  branchName?: string | null;
  preVatAmount?: number;
  vatAmount?: number;
  totalAmount?: number;
  discountAmount?: number;
  /** Tiền hàng trước chiết khấu = trước thuế + chiết khấu */
  grossAmount?: number;
  /** `false` = bị thay thế hoặc bị hủy, không cộng vào tổng */
  isCounted?: boolean;
  relations?: InvoiceRelation[];
  /** Tổng có dấu của các hóa đơn điều chỉnh đã ghép vào hóa đơn này */
  adjustmentAmount?: number;
  adjustmentCount?: number;
  /** Giá trị tính công nợ: tổng tiền + điều chỉnh; 0 nếu đã tính vào hóa đơn gốc hoặc hết hiệu lực */
  effectiveAmount?: number;
  /** Phần đã thu/chi vượt giá trị sau điều chỉnh */
  overpaidAmount?: number;
  /** Thuế suất: 0, 5, 8, 10, hoặc -1 (KCT), -2 (KTT) */
  vatRate?: number | null;
  netOffAmount?: number;
  remainingAmount?: number;
  settlementOrder?: string | null;
  licensePlate?: string | null;
  postingStatus?: string | null;
  description?: string | null;
  notes?: string;
  attachments?: InvoiceAttachmentRef[];
  attachmentCount?: number;
  /** Chỉ có ở API chi tiết: `undefined` = chưa tải, `[]` = hóa đơn không có dòng hàng */
  items?: InvoiceLineItem[];
  pdfFileKey?: string | null;
  xmlFileKey?: string | null;
  originalPdfStatus?: string | null;
  /** Nguồn PDF gốc: provider_original, manual_upload, failed; rỗng = chưa có */
  pdfSource?: string | null;
  pdfStatus?: InvoicePdfStatus | null;
  pdfError?: string | null;
  providerCode?: string | null;
  lookupUrl?: string | null;
  lookupCode?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Alias tương thích cho các module V1 bridge / test hiện có. */
export type FakeInvoice = InvoiceRow;

export interface InvoiceItemDto {
  id: string;
  lineNo?: number | null;
  itemCode?: string | null;
  description?: string | null;
  unit?: string | null;
  quantity?: number | string | null;
  unitPrice?: number | string | null;
  preVatAmount?: number | string | null;
  discountAmount?: number | string | null;
  vatRate?: number | string | null;
  vatRateLabel?: string | null;
  vatAmount?: number | string | null;
  totalAmount?: number | string | null;
  lineKind?: InvoiceLineKind | null;
  computedFields?: InvoiceComputedField[] | null;
}

/** Một dòng của `GET /api/v2/invoices/lines` */
export interface InvoicePartnerLineDto extends InvoiceItemDto {
  invoiceId: string;
  invoiceNo?: string | null;
  serialNo?: string | null;
  invoiceDate?: string | null;
  isCounted: boolean;
  partner?: string | null;
  taxCode?: string | null;
  taxInvoiceStatus?: number | null;
  branchIds?: string[];
  branches?: InvoiceBranchRef[];
}

/** Một dòng hóa đơn từ API `/api/v2/invoices`; số tiền API có thể trả dạng chuỗi decimal */
export interface InvoiceDto {
  id: string;
  categoryId?: string | null;
  categoryCode?: string | null;
  categoryName?: string | null;
  /** Phân loại, suy từ tài khoản của mục đích (`categoryId`). */
  categoryGroup?: InvoicePurposeGroup | null;
  suggestedAccounting?: SuggestedAccounting | null;
  direction?: InvoiceDirection | null;
  status?: string | null;
  invoiceNo?: string | null;
  serialNo?: string | null;
  invoiceDate?: string | null;
  sellerName?: string | null;
  sellerTaxCode?: string | null;
  sellerAddress?: string | null;
  sellerBank?: string | null;
  buyerName?: string | null;
  buyerPersonalName?: string | null;
  buyerTaxCode?: string | null;
  buyerCccd?: string | null;
  buyerAddress?: string | null;
  partner?: string | null;
  taxCode?: string | null;
  taxInvoiceStatus?: number | string | null;
  relatedInvoiceNo?: string | null;
  relatedSerialNo?: string | null;
  taxTab?: string | null;
  branchId?: string | null;
  branchIds?: string[] | null;
  branches?: InvoiceBranchRef[] | null;
  preVatAmount?: number | string | null;
  vatAmount?: number | string | null;
  totalAmount?: number | string | null;
  vatRate?: number | string | null;
  discountAmount?: number | string | null;
  grossAmount?: number | string | null;
  isCounted?: boolean | null;
  relations?: InvoiceRelation[] | null;
  adjustmentAmount?: number | string | null;
  adjustmentCount?: number | null;
  effectiveAmount?: number | string | null;
  overpaidAmount?: number | string | null;
  netOffAmount?: number | string | null;
  remainingAmount?: number | string | null;
  settlementOrder?: string | null;
  licensePlate?: string | null;
  pdfSource?: string | null;
  pdfStatus?: InvoicePdfStatus | null;
  pdfError?: string | null;
  providerCode?: string | null;
  lookupUrl?: string | null;
  lookupCode?: string | null;
  pdfFileKey?: string | null;
  xmlFileKey?: string | null;
  attachmentCount?: number | null;
  postingStatus?: string | null;
  notes?: string | null;
  description?: string | null;
  items?: InvoiceItemDto[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Hóa đơn bị thay thế/hủy không được cộng vào dòng tổng */
export interface InvoiceExcludedSummary {
  count: number;
  totalAmount: number;
}

export type InvoiceSummariesDto = Record<string, V2SummaryMetric | null>;

export interface InvoiceListResponseDto {
  items: InvoiceDto[];
  pagination: V2PaginationMeta;
  summaries: InvoiceSummariesDto;
  extraData?: { excludedInvoices?: InvoiceExcludedSummary | null } | null;
}

/** Phần không nằm trong dòng tổng của bảng kê dòng hàng */
export interface InvoiceLinesNotes {
  excludedLines: InvoiceExcludedSummary & { invoiceCount: number };
  /** Số hóa đơn có tổng các dòng lệch đầu hóa đơn */
  unmatchedInvoices: number;
}

export interface InvoicePartnerLinesResponseDto {
  items: InvoicePartnerLineDto[];
  pagination: V2PaginationMeta;
  summaries: InvoiceSummariesDto;
  extraData: InvoiceLinesNotes;
}

export type InvoiceColumnOptionDto = string | { value: string; label: string };

export interface InvoiceColumnOptionsResponseDto {
  items: InvoiceColumnOptionDto[];
  pagination: V2PaginationMeta;
}

export interface InvoiceOverviewFlow {
  count: number;
  /** Tiền trước thuế */
  preVat: number;
  vat: number;
  total: number;
}

export interface InvoiceOverviewTotals {
  /** Bán ra */
  out: InvoiceOverviewFlow;
  /** Mua vào */
  in: InvoiceOverviewFlow;
}

export interface InvoiceOverviewPartner {
  taxCode: string | null;
  name: string | null;
  count: number;
  amount: number;
}

export interface InvoiceOverviewPartners {
  items: InvoiceOverviewPartner[];
  /** Phần của các đối tác ngoài danh sách */
  others: number;
}

/** `GET /api/v2/invoices/overview` */
export interface InvoiceOverviewDto {
  totals: InvoiceOverviewTotals;
  compare: InvoiceOverviewTotals | null;
  /** 12 tháng gần nhất, cũ trước mới sau */
  months: (InvoiceOverviewTotals & { month: string })[];
  customers: InvoiceOverviewPartners;
  suppliers: InvoiceOverviewPartners;
}

export interface UpdateInvoicePayload {
  /** `null` = bỏ phân loại */
  categoryId?: string | null;
  branchIds?: string[];
  notes?: string | null;
}
