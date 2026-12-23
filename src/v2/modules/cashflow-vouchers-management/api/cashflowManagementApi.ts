import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { TraceabilityGraphData } from "@/v2/shared/components/organisms/v2-document-traceability";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type { CashflowB03Report } from "./dtos/cashflowB03.dto";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import {
  TableSortState,
  type V2FetchOptionsParams,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import type {
  CashflowBankAccount,
  CashflowCashBook,
  CashflowManagementDetail,
  CashflowManagementListFilter,
  CashflowManagementListResultDto,
  CashflowManagementRow,
  CashflowManagementUpdatePayload,
  CashflowManualCreatePayload,
  CashflowSourceType,
} from "./dtos/cashflowManagement.dto";

export const CASHFLOW_MANAGEMENT_BASE = "/api/v2/cashflow-vouchers-management";
const OPTIONS_PAGE_SIZE = 20;

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

/** Query bảng V2 + bộ lọc ngoài bảng → tham số list. Khóa cột của bảng trùng khóa API. */
export const toCashflowManagementListParams = (
  query: V2TableQuery,
  filter: CashflowManagementListFilter,
) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort:
    query.sorts
      .map(
        (s) =>
          `${s.direction === TableSortState.DESC ? "-" : ""}${s.columnKey}`,
      )
      .join(",") || undefined,
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  date_ranges: json(query.dateRanges),
  summary_keys: toSummaryKeysParam(query),
  sourceType: filter.sourceType,
  bankAccountId: filter.bankAccountId || undefined,
  cashBookId: filter.cashBookId || undefined,
});

const url = (id: string) => `${CASHFLOW_MANAGEMENT_BASE}/${id}`;

/** Sao kê ngân hàng và sổ quỹ V2: đọc, sửa nhãn, danh mục tài khoản. */
export const cashflowManagementApi = {
  list: async (query: V2TableQuery, filter: CashflowManagementListFilter) => {
    const { data } = await v2HttpClient.get<CashflowManagementListResultDto>(
      CASHFLOW_MANAGEMENT_BASE,
      { params: toCashflowManagementListParams(query, filter) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
  options: async (
    params: V2FetchOptionsParams,
    sourceType: CashflowSourceType,
  ) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${CASHFLOW_MANAGEMENT_BASE}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        sourceType,
      },
    });
    return toFetchOptionsResult(data);
  },
  get: async (id: string) =>
    (await v2HttpClient.get<CashflowManagementDetail>(url(id))).data,
  /** Sơ đồ chứng từ liên kết, đọc dữ liệu V2. */
  traceabilityGraph: async (id: string) =>
    (
      await v2HttpClient.get<TraceabilityGraphData>(
        `${url(id)}/traceability-graph`,
      )
    ).data,
  update: async (id: string, payload: CashflowManagementUpdatePayload) =>
    (await v2HttpClient.patch<CashflowManagementRow>(url(id), payload)).data,
  createManual: async (payload: CashflowManualCreatePayload) =>
    (
      await v2HttpClient.post<CashflowManagementRow>(
        `${CASHFLOW_MANAGEMENT_BASE}/manual`,
        payload,
      )
    ).data,
  bankAccounts: async () =>
    (
      await v2HttpClient.get<CashflowBankAccount[]>(
        `${CASHFLOW_MANAGEMENT_BASE}/bank-accounts`,
      )
    ).data ?? [],
  cashBooks: async () =>
    (
      await v2HttpClient.get<CashflowCashBook[]>(
        `${CASHFLOW_MANAGEMENT_BASE}/cash-books`,
      )
    ).data ?? [],
  /** Báo cáo B03 theo tháng; trống chi nhánh thì theo chi nhánh đang chọn ở header. */
  b03Report: async (year: number, branchId?: string | null) =>
    (
      await v2HttpClient.get<CashflowB03Report>(
        `${CASHFLOW_MANAGEMENT_BASE}/reports/b03`,
        { params: { year, branchId: branchId || undefined } },
      )
    ).data,
  stats: async () =>
    (
      await v2HttpClient.get<V2StatsResponse>(
        `${CASHFLOW_MANAGEMENT_BASE}/stats`,
      )
    ).data,
};
