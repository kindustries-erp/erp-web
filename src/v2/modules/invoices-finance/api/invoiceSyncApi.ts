import { readBlobErrorMessage } from "@/v2/core/export-jobs";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  BulkXmlResultDto,
  InvoiceFileRangeQuery,
  InvoiceFileType,
  InvoiceSyncDirection,
  OriginalPdfSyncRequest,
  OriginalPdfSyncStartDto,
  PortalCaptchaDto,
  PortalConfigDto,
  PortalLoginRequest,
  PortalLoginResultDto,
  PortalSyncRequest,
  PortalSyncResultDto,
  XmlImportResultDto,
} from "./dtos/invoiceSync.dto";

/** Route V1; backend ủy quyền sang V2 `einvoice-sync-finance` (ghi finance_* rồi mirror V1). */
export const INVOICE_SYNC_BASE = "/api/v1/erp-invoices";
export const INVOICE_SYNC_STREAM_PATH = `${INVOICE_SYNC_BASE}/portal/progress`;

const LONG_TIMEOUT = 10 * 60 * 1000;
const MULTIPART = { "Content-Type": "multipart/form-data" };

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

export const invoiceSyncApi = {
  /** Đồng bộ khoảng ngày từ Cổng; phần tải chi tiết chạy nền, theo dõi qua SSE `runId`. */
  syncPortal: async ({ direction, ...rest }: PortalSyncRequest) =>
    (
      await v2HttpClient.post<PortalSyncResultDto>(
        `${INVOICE_SYNC_BASE}/portal/sync`,
        { ...rest, type: direction === "IN" ? "purchase" : "sold" },
        { timeout: LONG_TIMEOUT },
      )
    ).data,

  /** Tải lại XML/chi tiết cho các hóa đơn còn thiếu của một chiều. */
  bulkDownloadXml: async (direction: InvoiceSyncDirection, runId: string) =>
    (
      await v2HttpClient.post<BulkXmlResultDto>(
        `${INVOICE_SYNC_BASE}/portal/bulk-download-xml`,
        { direction, runId },
      )
    ).data,

  getPortalConfig: async () =>
    (
      await v2HttpClient.get<PortalConfigDto>(
        `${INVOICE_SYNC_BASE}/portal/token`,
      )
    ).data,

  getCaptcha: async (): Promise<PortalCaptchaDto> => {
    const { data } = await v2HttpClient.get<PortalCaptchaDto>(
      `${INVOICE_SYNC_BASE}/portal/captcha`,
    );
    return { content: data.content, key: data.key };
  },

  login: async (body: PortalLoginRequest) =>
    (
      await v2HttpClient.post<PortalLoginResultDto>(
        `${INVOICE_SYNC_BASE}/portal/login`,
        body,
      )
    ).data,

  startOriginalPdfSync: async (body: OriginalPdfSyncRequest) =>
    (
      await v2HttpClient.post<OriginalPdfSyncStartDto>(
        `${INVOICE_SYNC_BASE}/original-pdf/sync-advanced`,
        body,
      )
    ).data,

  /** Nhập XML/PDF/ZIP; `runId` do client tạo để nghe SSE ngay từ dòng đầu. */
  importXml: async (
    direction: InvoiceSyncDirection,
    files: File[],
    runId: string,
  ) => {
    const form = new FormData();
    for (const file of files) form.append("files", file, file.name);
    form.append("runId", runId);
    const side = direction === "IN" ? "buyer" : "seller";
    const { data } = await v2HttpClient.post<XmlImportResultDto>(
      `${INVOICE_SYNC_BASE}/bulk-import-xml/${side}`,
      form,
      { headers: MULTIPART, timeout: LONG_TIMEOUT },
    );
    return data;
  },

  /** ZIP file PDF/XML của các hóa đơn đang chọn. */
  downloadSelectedFiles: (ids: string[], types: InvoiceFileType[]) =>
    postBlob(`${INVOICE_SYNC_BASE}/bulk-download-selected`, { ids, types }),

  /** ZIP file PDF/XML theo khoảng ngày và chiều. */
  downloadRangeFiles: (
    query: InvoiceFileRangeQuery,
    types: InvoiceFileType[],
  ) => postBlob(`${INVOICE_SYNC_BASE}/bulk-download-files`, { query, types }),
};
