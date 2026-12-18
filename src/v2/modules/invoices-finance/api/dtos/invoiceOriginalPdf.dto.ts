import type { InvoiceOriginalPdfLookup } from "@/v2/core/invoices";

/** `GET original-pdf/:id/lookup-info` (V1 route, V2 xử lý). */
export interface InvoiceOriginalPdfLookupDto extends InvoiceOriginalPdfLookup {
  invoiceId: string;
  invoiceNo: string;
  pdfSource: string | null;
  pdfFileKey: string | null;
  pdfError: string | null;
  hasXml: boolean;
}

/** `POST original-pdf/:id/download`: lỗi tải không phải lỗi HTTP, xem `success`. */
export interface InvoiceOriginalPdfDownloadDto {
  invoiceId: string;
  invoiceNo: string;
  success: boolean;
  pdfSource: string | null;
  pdfFileKey: string | null;
  pdfError: string | null;
}

export interface InvoiceOriginalPdfUploadDto {
  invoiceId: string;
  pdfFileKey: string;
  pdfSource: string;
}
