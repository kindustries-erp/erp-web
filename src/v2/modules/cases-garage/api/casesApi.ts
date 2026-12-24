import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2FetchOptionsResult } from "@/v2/shared/types/v2-table";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  GarageCaseConfigOptions,
  GarageCaseConfigPayload,
  GarageCaseCreatePayload,
  GarageCaseCustomerCasesResponse,
  GarageCaseDetail,
  GarageCaseHeaderPayload,
  GarageCaseLinePayload,
  GarageCaseLineSet,
  GarageCaseListResponse,
  GarageCasePlateSuggestion,
  GarageCaseRecordMutationResult,
} from "@/v2/core/cases-garage";
import type {
  CaseColumnOptionsParams,
  CaseListParams,
} from "../domain/caseQuery.type";

import {
  branchHeaders,
  compactParams,
  fileNameOf,
  readBlobError,
} from "./garageRequest";

const BASE = "/api/v2/cases-garage";

type WriteMethod = "patch" | "post" | "put" | "delete";

/** Ghi phiếu hoặc dòng; mọi lệnh ghi trả về phiếu sau khi lưu. */
const send = async (
  method: WriteMethod,
  url: string,
  branchId?: string,
  body?: object,
): Promise<GarageCaseRecordMutationResult> => {
  const { data } =
    method === "delete"
      ? await v2HttpClient.delete<GarageCaseRecordMutationResult>(
          url,
          branchHeaders(branchId),
        )
      : await v2HttpClient[method]<GarageCaseRecordMutationResult>(
          url,
          body,
          branchHeaders(branchId),
        );
  return data;
};

const getData = async <T>(
  url: string,
  branchId?: string,
  params?: object,
): Promise<T> => {
  const { data } = await v2HttpClient.get<T>(url, {
    ...(params ? { params: compactParams(params) } : {}),
    ...branchHeaders(branchId),
  });
  return data;
};

interface CaseExcelOptions {
  lineSet?: GarageCaseLineSet;
  branchId?: string;
}

const downloadCaseExcel = async (
  url: string,
  { lineSet, branchId }: CaseExcelOptions = {},
): Promise<{ blob: Blob; fileName: string | null }> => {
  const res = await v2HttpClient
    .get<Blob>(url, {
      responseType: "blob",
      ...(lineSet ? { params: { lineSet } } : {}),
      ...branchHeaders(branchId),
    })
    .catch(readBlobError);
  const header: unknown = res.headers?.["content-disposition"];
  return { blob: res.data, fileName: header ? fileNameOf(header, "") : null };
};

/** Tab Phiếu dịch vụ và drawer chi tiết. `branchId` là chi nhánh ERP, bỏ trống là mọi chi nhánh. */
export const casesApi = {
  /** Tạo phiếu nhập tay (đầu phiếu và hạng mục); trả phiếu vừa tạo. */
  create: (payload: GarageCaseCreatePayload, branchId?: string) =>
    send("post", BASE, branchId, payload),
  list: (params: CaseListParams = {}, branchId?: string) =>
    getData<GarageCaseListResponse>(BASE, branchId, params),

  detail: (id: string, branchId?: string) =>
    getData<GarageCaseDetail>(`${BASE}/${id}`, branchId),
  /**
   * File Excel "Báo giá sửa chữa" của phiếu đã lưu, server dựng cùng bố cục bản in A4. Phiếu bật hạng mục
   * hóa đơn riêng phải gửi `lineSet` (thiếu là 400). Tên file lấy theo `Content-Disposition`.
   */
  exportRepairQuote: (id: string, options?: CaseExcelOptions) =>
    downloadCaseExcel(`${BASE}/${id}/export/repair-quote`, options),

  /** File Excel "Quyết toán lệnh", cùng quy tắc `lineSet`; phiếu không phải xe bảo hiểm là 400. */
  exportInsuranceSettlement: (id: string, options?: CaseExcelOptions) =>
    downloadCaseExcel(`${BASE}/${id}/export/insurance-settlement`, options),

  /** Biển số đã từng làm (so khớp bỏ dấu), mỗi biển kèm phiếu gần nhất. */
  plateSuggest: (q: string, limit = 8, branchId?: string) =>
    getData<GarageCasePlateSuggestion[]>(`${BASE}/plate-suggest`, branchId, {
      q,
      limit,
    }),

  /** Khách đã từng sửa chữa theo tên (bỏ dấu), phiếu mới nhất trước; mỗi xe của khách một dòng. */
  customerSuggest: (q: string, limit = 8, branchId?: string) =>
    getData<GarageCasePlateSuggestion[]>(`${BASE}/customer-suggest`, branchId, {
      q,
      limit,
    }),

  detailByCode: (code: string, branchId?: string) =>
    getData<GarageCaseDetail>(
      `${BASE}/by-code/${encodeURIComponent(code)}`,
      branchId,
    ),

  columnOptions: async (
    params: CaseColumnOptionsParams,
    branchId?: string,
  ): Promise<V2FetchOptionsResult> => {
    const { items, pagination } = await getData<
      V2PaginatedResponse<V2FetchOptionsResult["items"][number]>
    >(`${BASE}/column-options`, branchId, params);
    return { items, total: pagination.total, next: pagination.next };
  },

  customerCases: (id: string, params: CaseListParams = {}, branchId?: string) =>
    getData<GarageCaseCustomerCasesResponse>(
      `${BASE}/${id}/customer-cases`,
      branchId,
      params,
    ),

  configOptions: () =>
    getData<GarageCaseConfigOptions>(`${BASE}/config-options`),

  /** Không lọc khóa rỗng: `null` nghĩa là xóa giá trị. */
  updateConfig: async (
    id: string,
    payload: GarageCaseConfigPayload,
    branchId?: string,
  ): Promise<GarageCaseRecordMutationResult> => {
    const { data } = await v2HttpClient.patch<GarageCaseRecordMutationResult>(
      `${BASE}/${id}/config`,
      payload,
      branchHeaders(branchId),
    );
    return data;
  },

  /** Sửa đầu phiếu; chỉ gửi field đổi. Phiếu KGara: lưu sửa đè ở v2. */
  update: (id: string, payload: GarageCaseHeaderPayload, branchId?: string) =>
    send("patch", `${BASE}/${id}`, branchId, payload),

  addLine: (id: string, payload: GarageCaseLinePayload, branchId?: string) =>
    send("post", `${BASE}/${id}/services`, branchId, payload),

  replaceLine: (
    id: string,
    lineId: string,
    payload: GarageCaseLinePayload,
    branchId?: string,
  ) => send("put", `${BASE}/${id}/services/${lineId}`, branchId, payload),

  /** Dòng KGara chỉ đánh dấu xóa ở v2, về KGara được. */
  removeLine: (id: string, lineId: string, branchId?: string) =>
    send("delete", `${BASE}/${id}/services/${lineId}`, branchId),

  /** Về giá trị KGara cho header; bỏ trống `fields` là về mọi field đang sửa đè. */
  revert: (id: string, fields?: string[], branchId?: string) =>
    send("post", `${BASE}/${id}/revert`, branchId, fields ? { fields } : {}),

  revertLine: (id: string, lineId: string, branchId?: string) =>
    send("post", `${BASE}/${id}/services/${lineId}/revert`, branchId, {}),
};
