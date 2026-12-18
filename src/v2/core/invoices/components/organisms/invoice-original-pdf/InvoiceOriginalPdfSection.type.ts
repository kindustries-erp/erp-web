/** Thông tin tra cứu PDF gốc của một hóa đơn (route `lookup-info`). */
export interface InvoiceOriginalPdfLookup {
  providerCode: string;
  providerName: string;
  msttcgp: string | null;
  lookupCode: string | null;
  lookupUrl: string | null;
  hints: { label: string; value: string }[];
}

export interface InvoiceOriginalPdfState {
  pdfSource?: string | null;
  pdfError?: string | null;
  pdfFileKey?: string | null;
}

export interface InvoiceOriginalPdfSectionProps {
  state: InvoiceOriginalPdfState;
  lookup?: InvoiceOriginalPdfLookup | null;
  lookupLoading?: boolean;
  /** Có quyền sửa hóa đơn: hiện nút tải lại và tải lên. */
  canEdit?: boolean;
  downloading?: boolean;
  uploading?: boolean;
  onDownload?: () => void;
  onUpload?: (file: File) => void;
  /** Lỗi chọn tệp (sai định dạng, quá 10MB) để module báo. */
  onUploadRejected?: (reason: "type" | "size" | "count") => void;
}
