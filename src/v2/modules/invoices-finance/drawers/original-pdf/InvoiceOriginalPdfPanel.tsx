import * as React from "react";
import { InvoiceOriginalPdfSection, type InvoiceRow } from "@/v2/core/invoices";
import { useInvoiceOriginalPdf } from "../../hooks/useInvoiceOriginalPdf";

export interface InvoiceOriginalPdfPanelProps {
  invoice: InvoiceRow;
  /** Tab Tài liệu & PDF đang mở: mới đọc thông tin tra cứu (đọc XML trên R2). */
  active: boolean;
  canEdit: boolean;
}

/** Ghép mục PDF gốc của core với API theo id. Trạng thái ưu tiên bản tra cứu mới nhất. */
export const InvoiceOriginalPdfPanel: React.FC<
  InvoiceOriginalPdfPanelProps
> = ({ invoice, active, canEdit }) => {
  const pdf = useInvoiceOriginalPdf(invoice.id, active);
  const info = pdf.lookup.data;
  const state = info ?? {
    pdfSource: invoice.pdfSource,
    pdfError: invoice.pdfError,
    pdfFileKey: invoice.pdfFileKey,
  };

  return (
    <InvoiceOriginalPdfSection
      state={state}
      lookup={info}
      lookupLoading={pdf.lookup.isLoading && active}
      canEdit={canEdit}
      downloading={pdf.download.isPending}
      uploading={pdf.upload.isPending}
      onDownload={() => pdf.download.mutate()}
      onUpload={(file) => pdf.upload.mutate(file)}
      onUploadRejected={pdf.rejectUpload}
    />
  );
};
InvoiceOriginalPdfPanel.displayName = "InvoiceOriginalPdfPanel";
