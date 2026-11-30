import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2FetchOptionsResult } from "@/v2/shared/types/v2-table";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  GarageCaseConfigOptions,
  GarageCaseConfigPayload,
  GarageCaseCustomerCasesResponse,
  GarageCaseDetail,
  GarageCaseListResponse,
  GarageCaseRecordMutationResult,
} from "@/v2/core/cases-garage";
import type {
  CaseColumnOptionsParams,
  CaseListParams,
} from "../domain/caseQuery.type";

import { branchHeaders, compactParams } from "./garageRequest";

const BASE = "/api/v2/cases-garage";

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

/** Tab Phiếu dịch vụ và drawer chi tiết. `branchId` là chi nhánh ERP, bỏ trống là mọi chi nhánh. */
export const casesApi = {
  list: (params: CaseListParams = {}, branchId?: string) =>
    getData<GarageCaseListResponse>(BASE, branchId, params),

  detail: (id: string, branchId?: string) =>
    getData<GarageCaseDetail>(`${BASE}/${id}`, branchId),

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
};
