import { readBlobErrorMessage } from "@/v2/core/export-jobs";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  InvoiceFilesZipPreviewDto,
  InvoiceFilesZipRequest,
} from "./dtos/invoiceSync.dto";

const INVOICE_FILES_ZIP = "/api/v2/invoices/files/zip";
const LONG_TIMEOUT = 10 * 60 * 1000;

/** ZIP file PDF/XML gốc của nhiều hóa đơn; server gửi theo luồng. */
export const invoiceFileExportApi = {
  /** Đếm hóa đơn và file trước khi tải */
  preview: async (
    request: InvoiceFilesZipRequest,
  ): Promise<InvoiceFilesZipPreviewDto> => {
    const { data } = await v2HttpClient.post<InvoiceFilesZipPreviewDto>(
      `${INVOICE_FILES_ZIP}/preview`,
      request,
    );
    return data;
  },

  /** Lỗi dạng blob: ném message của server, rỗng thì UI tự dùng chuỗi đã dịch. */
  download: async (request: InvoiceFilesZipRequest): Promise<Blob> => {
    try {
      const { data } = await v2HttpClient.post<Blob>(
        INVOICE_FILES_ZIP,
        request,
        { responseType: "blob", timeout: LONG_TIMEOUT },
      );
      return data;
    } catch (error) {
      throw new Error(await readBlobErrorMessage(error));
    }
  },
};
