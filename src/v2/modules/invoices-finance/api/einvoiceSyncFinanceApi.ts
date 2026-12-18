import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  EinvoiceSyncRunDto,
  EinvoiceSyncRunLineListDto,
  EinvoiceSyncRunListDto,
  EinvoiceSyncRunsQuery,
} from "./dtos/einvoiceSyncRun.dto";
import type {
  BulkXmlResultDto,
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

/** Route V2 của module API `einvoice-sync-finance`. */
export const EINVOICE_SYNC_BASE = "/api/v2/einvoice-sync-finance";
export const EINVOICE_SYNC_STREAM_PATH = `${EINVOICE_SYNC_BASE}/runs/stream`;

/** Số dòng log tối đa mỗi lần đọc (`runs/:id/lines`). */
export const RUN_LINES_PAGE_SIZE = 1000;

const LONG_TIMEOUT = 10 * 60 * 1000;
const MULTIPART = { "Content-Type": "multipart/form-data" };

export const einvoiceSyncFinanceApi = {
  /** Đồng bộ khoảng ngày từ Cổng; phần tải chi tiết chạy nền, theo dõi qua SSE `runId`. */
  syncPortal: async (body: PortalSyncRequest) =>
    (
      await v2HttpClient.post<PortalSyncResultDto>(
        `${EINVOICE_SYNC_BASE}/portal/sync`,
        body,
        { timeout: LONG_TIMEOUT },
      )
    ).data,

  /** Tải lại XML/chi tiết cho các hóa đơn còn thiếu của một chiều. */
  bulkDownloadXml: async (direction: InvoiceSyncDirection, runId: string) =>
    (
      await v2HttpClient.post<BulkXmlResultDto>(
        `${EINVOICE_SYNC_BASE}/portal/xml-refetch`,
        { direction, runId },
      )
    ).data,

  getPortalConfig: async () =>
    (
      await v2HttpClient.get<PortalConfigDto>(
        `${EINVOICE_SYNC_BASE}/portal/config`,
      )
    ).data,

  getCaptcha: async (): Promise<PortalCaptchaDto> => {
    const { data } = await v2HttpClient.get<PortalCaptchaDto>(
      `${EINVOICE_SYNC_BASE}/portal/captcha`,
    );
    return { content: data.content, key: data.key };
  },

  login: async (body: PortalLoginRequest) =>
    (
      await v2HttpClient.post<PortalLoginResultDto>(
        `${EINVOICE_SYNC_BASE}/portal/login`,
        body,
      )
    ).data,

  /** Lượt tải PDF gốc theo chiều và kỳ; trả ngay `runId`, tiến độ qua SSE. */
  startOriginalPdfSync: async (body: OriginalPdfSyncRequest) =>
    (
      await v2HttpClient.post<OriginalPdfSyncStartDto>(
        `${EINVOICE_SYNC_BASE}/original-pdf/runs`,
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
    const { data } = await v2HttpClient.post<XmlImportResultDto>(
      `${EINVOICE_SYNC_BASE}/xml-import/${direction}`,
      form,
      { headers: MULTIPART, timeout: LONG_TIMEOUT },
    );
    return data;
  },

  listRuns: async (params: EinvoiceSyncRunsQuery = {}) =>
    (
      await v2HttpClient.get<EinvoiceSyncRunListDto>(
        `${EINVOICE_SYNC_BASE}/runs`,
        { params },
      )
    ).data,

  getRun: async (id: string) =>
    (
      await v2HttpClient.get<EinvoiceSyncRunDto>(
        `${EINVOICE_SYNC_BASE}/runs/${encodeURIComponent(id)}`,
      )
    ).data,

  /** Log của lượt sau `afterSeq` (theo thứ tự `seq`). */
  getRunLines: async (id: string, afterSeq = 0) =>
    (
      await v2HttpClient.get<EinvoiceSyncRunLineListDto>(
        `${EINVOICE_SYNC_BASE}/runs/${encodeURIComponent(id)}/lines`,
        { params: { afterSeq, pageSize: RUN_LINES_PAGE_SIZE } },
      )
    ).data,
};
