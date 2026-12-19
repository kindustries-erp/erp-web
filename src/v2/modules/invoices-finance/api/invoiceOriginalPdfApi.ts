import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  InvoiceOriginalPdfDownloadDto,
  InvoiceOriginalPdfLookupDto,
  InvoiceOriginalPdfUploadDto,
} from "./dtos/invoiceOriginalPdf.dto";
import { EINVOICE_SYNC_BASE } from "./einvoiceSyncFinanceApi";

const base = (id: string) =>
  `${EINVOICE_SYNC_BASE}/original-pdf/invoices/${encodeURIComponent(id)}`;

/** Tải cổng NCC có thể qua captcha: cho request một HĐ tối đa 2 phút. */
const DOWNLOAD_TIMEOUT = 2 * 60 * 1000;

/** PDF gốc của một hóa đơn: tra cứu, tải lại từ NCC/S-Invoice, tải lên tay. */
export const invoiceOriginalPdfApi = {
  getLookupInfo: async (id: string) =>
    (
      await v2HttpClient.get<InvoiceOriginalPdfLookupDto>(
        `${base(id)}/lookup-info`,
      )
    ).data,

  download: async (id: string) =>
    (
      await v2HttpClient.post<InvoiceOriginalPdfDownloadDto>(
        `${base(id)}/download`,
        {},
        { timeout: DOWNLOAD_TIMEOUT },
      )
    ).data,

  upload: async (id: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return (
      await v2HttpClient.post<InvoiceOriginalPdfUploadDto>(
        `${base(id)}/manual-upload`,
        form,
        { headers: { "Content-Type": "multipart/form-data" } },
      )
    ).data;
  },
};
