import type { SuggestedAccounting } from "@/v2/core/posting-rules";
import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";

export type InvoiceDirection = "IN" | "OUT";
export type TaxTab = "all" | "new" | "replacement" | "adjustment";
export type PostingStatus = "POSTED" | "PENDING" | "UNPOSTED";
export type InvoiceView = "overview" | "audit" | "tax";
export type InvoiceDetailMode = "view" | "edit";
export type InvoiceDetailTabKey =
  | "info"
  | "items"
  | "partner"
  | "documents"
  | "netoff";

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
}

export interface InvoiceRow {
  id: string;
  categoryId?: string | null;
  categoryCode?: string | null;
  categoryName?: string | null;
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
  pdfError?: string | null;
  providerCode?: string | null;
  lookupUrl?: string | null;
  lookupCode?: string | null;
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
}

/** Một dòng hóa đơn từ API `/api/v2/invoices`; số tiền API có thể trả dạng chuỗi decimal */
export interface InvoiceDto {
  id: string;
  categoryId?: string | null;
  categoryCode?: string | null;
  categoryName?: string | null;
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
  netOffAmount?: number | string | null;
  remainingAmount?: number | string | null;
  settlementOrder?: string | null;
  licensePlate?: string | null;
  pdfSource?: string | null;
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
}

export type InvoiceSummariesDto = Record<string, V2SummaryMetric | null>;

export interface InvoiceListResponseDto {
  items: InvoiceDto[];
  pagination: V2PaginationMeta;
  summaries: InvoiceSummariesDto;
}

export type InvoiceColumnOptionDto = string | { value: string; label: string };

export interface InvoiceColumnOptionsResponseDto {
  items: InvoiceColumnOptionDto[];
  pagination: V2PaginationMeta;
}

export interface InvoiceStatsDto {
  monthTotal: number;
  monthPreVat: number;
}

export interface InvoiceCashTrendDto {
  label: string;
  cashIn: number;
  cashOut: number;
  vatIn?: number;
  vatOut?: number;
}

export interface InvoiceDashboardStatsDto {
  cashTrend: InvoiceCashTrendDto[];
}

export interface InvoiceDashboardPartnerDto {
  taxCode: string;
  partnerName: string;
  totalInAmount: number;
  totalOutAmount: number;
  payableAmount: number;
  receivableAmount: number;
}

export interface InvoiceDashboardPartnersDto {
  items: InvoiceDashboardPartnerDto[];
  total: number;
}

export interface UpdateInvoicePayload {
  /** `null` = bỏ phân loại */
  categoryId?: string | null;
  branchIds?: string[];
  notes?: string | null;
}
