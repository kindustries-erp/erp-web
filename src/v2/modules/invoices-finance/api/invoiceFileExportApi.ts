import { readBlobErrorMessage } from "@/v2/core/export-jobs";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  InvoiceFileRangeQuery,
  InvoiceFileType,
} from "./dtos/invoiceSync.dto";

/** Xuất ZIP file PDF/XML: backend còn ở route V1 (đọc `erp_invoices`), chưa có bản V2. */
const INVOICE_FILE_EXPORT_BASE = "/api/v1/erp-invoices";
const LONG_TIMEOUT = 10 * 60 * 1000;

/** Lỗi blob: message của server, rỗng thì UI tự dùng chuỗi đã dịch. */
async function postBlob(path: string, body: unknown) {
  try {
    const { data } = await v2HttpClient.post<Blob>(path, body, {
      responseType: "blob",
      timeout: LONG_TIMEOUT,
    });
    return data;
  } catch (error) {
    throw new Error(await readBlobErrorMessage(error));
  }
}

export const invoiceFileExportApi = {
  /** ZIP file PDF/XML của các hóa đơn đang chọn. */
  downloadSelectedFiles: (ids: string[], types: InvoiceFileType[]) =>
    postBlob(`${INVOICE_FILE_EXPORT_BASE}/bulk-download-selected`, {
      ids,
      types,
    }),

  /** ZIP file PDF/XML theo khoảng ngày và chiều. */
  downloadRangeFiles: (
    query: InvoiceFileRangeQuery,
    types: InvoiceFileType[],
  ) =>
    postBlob(`${INVOICE_FILE_EXPORT_BASE}/bulk-download-files`, {
      query,
      types,
    }),
};
