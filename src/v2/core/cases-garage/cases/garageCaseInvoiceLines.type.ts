/** Dịch vụ xuất hóa đơn của phiếu (chế độ "Xuất hóa đơn theo hạng mục riêng"), khớp DTO `api/v2/cases-garage/:id/invoice-lines`. */

/** Bộ dòng dùng để in hoặc xuất báo giá: dịch vụ thực làm hay dịch vụ xuất hóa đơn. */
export enum GarageCaseLineSet {
  ACTUAL = "ACTUAL",
  INVOICE = "INVOICE",
}

export interface GarageCaseInvoiceLine {
  id: string;
  lineNumber: number;
  description: string | null;
  productCode: string | null;
  productName: string | null;
  /** `DV` dịch vụ, `PT` phụ tùng. */
  productTypeCode: string | null;
  unitName: string | null;
  quantity: number | null;
  unitPrice: number | null;
  lineDiscountAmount: number | null;
  taxRate: number | null;
  amountBeforeTax: number;
  amountWithTax: number;
  /** Dòng thực làm được sao chép sang (nếu có). */
  sourceLineId: string | null;
}

/** Body một dòng của `PUT :id/invoice-lines`; tiền do server tính. */
export interface GarageCaseInvoiceLineInput {
  description?: string;
  productCode?: string;
  productName?: string;
  productTypeCode?: string;
  unitName?: string;
  quantity?: number;
  unitPrice?: number;
  lineDiscountAmount?: number;
  taxRate?: number;
  sourceLineId?: string;
  lineNumber?: number;
}

/** Đối chiếu tổng hóa đơn với tổng phiếu. `difference` = `total` − `caseTotal`. */
export interface GarageCaseInvoiceLinesSummary {
  enabled: boolean;
  lineCount: number;
  total: number;
  caseTotal: number;
  difference: number;
  /** Lệch dưới 1 đồng, hoặc chế độ đang tắt. */
  matched: boolean;
}

export interface GarageCaseInvoiceLinesResponse {
  items: GarageCaseInvoiceLine[];
  summary: GarageCaseInvoiceLinesSummary;
}

/** Bản nháp sao chép từ dòng thực làm (chưa lưu). */
export type GarageCaseInvoiceLineDraftItem = GarageCaseInvoiceLineInput & {
  amountBeforeTax: number;
  amountWithTax: number;
};

export interface GarageCaseInvoiceLinesDraftResponse {
  items: GarageCaseInvoiceLineDraftItem[];
  summary: GarageCaseInvoiceLinesSummary;
}
