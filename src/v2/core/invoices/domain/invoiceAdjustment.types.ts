import type { InvoiceDirection } from "./invoice.types";

/** Phần thay đổi hoặc giá trị của một dòng hàng; tiền có dấu. */
export interface InvoiceLineChange {
  quantity: number;
  preVatAmount: number;
  totalAmount: number;
}

export interface InvoiceAdjustedLine {
  lineId: string;
  adjustment: InvoiceLineChange;
  effective: InvoiceLineChange;
}

/** Dòng trên hóa đơn điều chỉnh không tìm được dòng gốc. */
export interface InvoiceUnmatchedLine extends InvoiceLineChange {
  id: string;
  invoiceId: string;
  invoiceNo: string;
  description?: string;
  unit?: string;
}

export interface InvoiceAdjustmentSource {
  invoiceId: string;
  invoiceNo: string;
  serialNo?: string;
  invoiceDate: string;
  totalAmount: number;
  /** Số tiền không ghi trên dòng hàng nào */
  unspecifiedAmount: number;
}

/** Dòng hàng của hóa đơn gốc sau các hóa đơn điều chỉnh đã ghép; chưa ghép thì cả ba mảng rỗng. */
export interface InvoiceAdjustedLines {
  lines: InvoiceAdjustedLine[];
  unmatched: InvoiceUnmatchedLine[];
  adjustments: InvoiceAdjustmentSource[];
}

/** Căn cứ ghép: có số gốc, khớp duy nhất, cùng số tiền, kế toán tự chọn. */
export type InvoiceMatchBasis =
  | "REFERENCE"
  | "UNIQUE"
  | "SAME_AMOUNT"
  | "MANUAL";

/** Không gợi ý được: hóa đơn gốc không có trong hệ thống, hoặc không tìm thấy hóa đơn phù hợp. */
export type InvoiceNoMatchReason = "ORIGINAL_MISSING" | "NOT_FOUND";

export interface InvoiceMatchInvoice {
  id: string;
  direction: InvoiceDirection;
  invoiceNo: string;
  serialNo?: string;
  invoiceDate: string;
  partnerName?: string;
  partnerTaxCode?: string;
  totalAmount: number;
  adjustmentAmount: number;
  effectiveAmount: number;
  /** Đã thu/chi */
  netOffAmount: number;
}

export interface InvoiceMatchSuggestion {
  adjusting: InvoiceMatchInvoice;
  original?: InvoiceMatchInvoice;
  basis?: InvoiceMatchBasis;
  reason?: InvoiceNoMatchReason;
  relatedInvoiceNo?: string;
  relatedSerialNo?: string;
}

export interface InvoiceMatchPair {
  adjustingInvoiceId: string;
  originalInvoiceId: string;
  basis?: InvoiceMatchBasis;
}
