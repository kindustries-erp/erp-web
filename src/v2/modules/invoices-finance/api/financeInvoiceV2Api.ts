import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import type {
  InvoiceBranchRef,
  InvoiceColumnOptionsResponseDto,
  InvoiceDashboardPartnersDto,
  InvoiceDashboardStatsDto,
  InvoiceDto,
  InvoiceListResponseDto,
  InvoiceStatsDto,
  UpdateInvoicePayload,
} from "@/v2/core/invoices";
import type { InvoiceListQueryParams } from "./adapters/invoiceQueryAdapter";

/** CRUD, chi nhánh và gợi ý cột dùng API v2; dashboard/stats & fallback tải file cũ dùng v1 */
const V1_BASE_URL = "/api/v1/erp-invoices";
const V2_INVOICES_URL = "/api/v2/invoices";
const V2_BRANCHES_URL = "/api/v2/branches";
const DASHBOARD_URL = `${V1_BASE_URL}/dashboard`;
const BRANCH_PAGE_SIZE = 200;

export interface InvoiceColumnOptionsParams {
  column: string;
  search: string;
  page: number;
  pageSize: number;
  /** JSON bộ lọc cột (đã gồm chiều hóa đơn nếu cần), API v2 đọc theo tên `filters` */
  filters?: string;
}

/** Client API của module hóa đơn trên V2 */
export const invoicesFinanceApi = {
  list: async (
    params: InvoiceListQueryParams,
  ): Promise<InvoiceListResponseDto> => {
    const { data } = await v2HttpClient.get<InvoiceListResponseDto>(
      V2_INVOICES_URL,
      { params },
    );
    return data;
  },

  getColumnOptions: async (
    params: InvoiceColumnOptionsParams,
  ): Promise<InvoiceColumnOptionsResponseDto> => {
    const { data } = await v2HttpClient.get<InvoiceColumnOptionsResponseDto>(
      `${V2_INVOICES_URL}/column-options`,
      {
        params: {
          column: params.column,
          search: params.search,
          page: params.page,
          pageSize: params.pageSize,
          filters: params.filters,
        },
      },
    );
    return data;
  },

  /** Chi tiết một hóa đơn từ API V2 (`GET /api/v2/invoices/:id`) */
  get: async (id: string): Promise<InvoiceDto> => {
    const { data } = await v2HttpClient.get<{ data: InvoiceDto }>(
      `${V2_INVOICES_URL}/${id}`,
    );
    return data.data;
  },

  /** Cập nhật hóa đơn (chi nhánh, ghi chú) qua API V2 */
  update: async (
    id: string,
    payload: UpdateInvoicePayload,
  ): Promise<InvoiceDto> => {
    const { data } = await v2HttpClient.patch<{ data: InvoiceDto }>(
      `${V2_INVOICES_URL}/${id}`,
      payload,
    );
    return data.data;
  },

  /** Gán hoặc bỏ phân loại cho nhiều hóa đơn */
  bulkSetCategory: async (
    ids: string[],
    categoryId: string | null,
  ): Promise<void> => {
    await v2HttpClient.patch(`${V2_INVOICES_URL}/bulk-set-category`, {
      ids,
      categoryId,
    });
  },

  /** Xóa mềm hóa đơn nháp qua API V2 */
  remove: async (id: string): Promise<void> => {
    await v2HttpClient.delete(`${V2_INVOICES_URL}/${id}`);
  },

  /** Danh sách chi nhánh hoạt động từ `/api/v2/branches` */
  listBranches: async (): Promise<InvoiceBranchRef[]> => {
    const { data } = await v2HttpClient.get<{ items?: InvoiceBranchRef[] }>(
      V2_BRANCHES_URL,
      { params: { page: 1, pageSize: BRANCH_PAGE_SIZE } },
    );
    return data.items ?? [];
  },

  /** Fallback pre-signed URL cho file XML/PDF legacy chưa qua `file_attachments` */
  getLegacyDownloadUrl: async (
    id: string,
    type: "pdf" | "xml",
  ): Promise<{ url: string; expiresAt: string }> => {
    const { data } = await v2HttpClient.get<{ url: string; expiresAt: string }>(
      `${V1_BASE_URL}/${id}/download-url`,
      { params: { type } },
    );
    return data;
  },

  /** Cấn trừ hóa đơn với giao dịch ngân hàng / sổ quỹ */
  linkVouchers: async (
    id: string,
    payload: { bankTransactionId: string; netOffAmount?: number }[],
  ): Promise<{ message: string }> => {
    const { data } = await v2HttpClient.post<{ message: string }>(
      `${V1_BASE_URL}/${id}/net-off-vouchers`,
      payload,
    );
    return data;
  },

  /** Tải toàn bộ file đính kèm hóa đơn dưới dạng ZIP qua API V2 */
  downloadAttachmentsZip: async (id: string): Promise<Blob> => {
    const { data } = await v2HttpClient.get<Blob>(
      `${V2_INVOICES_URL}/${id}/attachments/zip`,
      { responseType: "blob" },
    );
    return data;
  },

  /** Số liệu chip tab tháng hiện tại theo khung `V2StatsResponse` (`GET /api/v2/invoices/stats`). */
  getV2Stats: async (): Promise<V2StatsResponse> => {
    const { data } = await v2HttpClient.get<V2StatsResponse>(
      `${V2_INVOICES_URL}/stats`,
    );
    return data;
  },

  /** KPI tháng hiện tại của một chiều (IN = mua vào, OUT = bán ra) */
  getStats: async (direction: "IN" | "OUT"): Promise<InvoiceStatsDto> => {
    const { data } = await v2HttpClient.get<InvoiceStatsDto>(
      `${V1_BASE_URL}/stats`,
      { params: { direction } },
    );
    return data;
  },

  /** Xu hướng dòng tiền và VAT theo tháng */
  getDashboardStats: async (): Promise<InvoiceDashboardStatsDto> => {
    const { data } = await v2HttpClient.get<InvoiceDashboardStatsDto>(
      `${DASHBOARD_URL}/stats`,
    );
    return data;
  },

  /** Đối tác và công nợ; trang đầu để vẽ cơ cấu đối tác */
  getDashboardPartners: async (
    pageSize: number,
  ): Promise<InvoiceDashboardPartnersDto> => {
    const { data } = await v2HttpClient.get<InvoiceDashboardPartnersDto>(
      `${DASHBOARD_URL}/partners`,
      { params: { page: 1, pageSize } },
    );
    return data;
  },
};

export const financeInvoiceV2Api = invoicesFinanceApi;
