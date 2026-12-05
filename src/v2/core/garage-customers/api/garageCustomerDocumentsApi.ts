import type { GarageCaseCustomerCasesResponse } from "@/v2/core/cases-garage";
import type { ReceptionListItem } from "@/v2/core/vehicle-receptions";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toGarageCustomerListParams } from "./garageCustomersApi";

export const GARAGE_CUSTOMER_CASES_BASE =
  "/api/v2/cases-garage/by-garage-customer";
export const GARAGE_CUSTOMER_RECEPTIONS_BASE =
  "/api/v2/vehicle-receptions-garage";

/** Bỏ khóa rỗng để query string gọn và backend dùng mặc định. */
const compact = <T extends object>(params: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  ) as Partial<T>;

/** Query bảng V2 → tham số `GET cases-garage/by-garage-customer/:id` (kèm `summary_keys`). */
export const toGarageCustomerCaseParams = (query: V2TableQuery) =>
  compact({
    ...toGarageCustomerListParams(query),
    summary_keys: toSummaryKeysParam(query),
  });

/** Query bảng V2 → tham số danh sách phiếu tiếp nhận, giới hạn theo khách. */
export const toGarageCustomerReceptionParams = (
  customerId: string,
  query: V2TableQuery,
) => compact({ ...toGarageCustomerListParams(query), customerId });

export interface GarageCustomerReceptionsResult {
  items: ReceptionListItem[];
  total: number;
}

/** Chứng từ của một khách garage: phiếu dịch vụ (kèm công nợ) và phiếu tiếp nhận. */
export const garageCustomerDocumentsApi = {
  cases: async (
    customerId: string,
    query: V2TableQuery,
  ): Promise<GarageCaseCustomerCasesResponse> => {
    const { data } = await v2HttpClient.get<GarageCaseCustomerCasesResponse>(
      `${GARAGE_CUSTOMER_CASES_BASE}/${customerId}`,
      { params: toGarageCustomerCaseParams(query) },
    );
    return data;
  },
  receptions: async (
    customerId: string,
    query: V2TableQuery,
  ): Promise<GarageCustomerReceptionsResult> => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<ReceptionListItem>
    >(GARAGE_CUSTOMER_RECEPTIONS_BASE, {
      params: toGarageCustomerReceptionParams(customerId, query),
    });
    return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
  },
};
