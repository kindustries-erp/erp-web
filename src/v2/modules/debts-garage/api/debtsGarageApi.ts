import type {
  DebtAnalytics,
  DebtDirection,
  DebtGroupAllocation,
  DebtGroupApi,
  DebtGroupBy,
  DebtListFilter,
  DebtPartyKey,
} from "@/v2/core/debts";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2OverviewResponse } from "@/v2/shared/types";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import {
  TableSortState,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import type {
  DebtExcessCasesDto,
  DebtGroupCasesDto,
  DebtGroupListDto,
  DebtHorizonCasesDto,
} from "./dtos/debtsGarage.dto";

export const DEBTS_GARAGE_BASE = "/api/v2/cashflow-garage/debts";
const OPTIONS_PAGE_SIZE = 20;

const isNotFound = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status === 404;

/** Phải thu đọc `customers`, phải trả đọc `suppliers` (tên route giữ như API). */
export const debtPath = (direction: DebtDirection) =>
  `${DEBTS_GARAGE_BASE}/${direction === "RECEIVABLE" ? "customers" : "suppliers"}`;

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

const sortParam = (query: V2TableQuery) =>
  query.sorts
    .map(
      (s) => `${s.direction === TableSortState.DESC ? "-" : ""}${s.columnKey}`,
    )
    .join(",") || undefined;

/** Bộ lọc của bảng (không phân trang); dùng chung cho list và body xuất Excel. */
export const toDebtFilterParams = (
  query: V2TableQuery,
  filter: DebtListFilter,
) => ({
  search: query.search?.trim() || undefined,
  sort: sortParam(query),
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  date_ranges: json(query.dateRanges),
  groupBy: filter.groupBy,
  scope: filter.scope,
});

/** Query bảng V2 + bộ lọc ngoài bảng → tham số list. Khóa cột trùng khóa API. */
export const toDebtListParams = (
  query: V2TableQuery,
  filter: DebtListFilter,
) => ({
  page: query.page,
  pageSize: query.pageSize,
  ...toDebtFilterParams(query, filter),
  summary_keys: toSummaryKeysParam(query),
});

/** Danh sách theo mốc và phiếu thu/chi vượt: API chỉ nhận một cột sắp (`sortBy`, `sortOrder`). */
export const toDebtHorizonParams = (
  query: V2TableQuery,
  groupBy?: DebtListFilter["groupBy"],
) => {
  const [sort] = query.sorts;
  return {
    page: query.page,
    pageSize: query.pageSize,
    search: query.search?.trim() || undefined,
    sortBy: sort?.columnKey,
    sortOrder: sort
      ? sort.direction === TableSortState.ASC
        ? "ASC"
        : "DESC"
      : undefined,
    groupBy,
  };
};

export const debtsGarageApi: DebtGroupApi = {
  list: async (direction, query, filter) => {
    const { data } = await v2HttpClient.get<DebtGroupListDto>(
      debtPath(direction),
      { params: toDebtListParams(query, filter) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
  options: async (direction, params, filter) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${debtPath(direction)}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: params.filtersStr,
        groupBy: filter.groupBy,
        scope: filter.scope,
      },
    });
    return toFetchOptionsResult(data);
  },
  cases: async (direction, groupKey, query, filter) => {
    let data: DebtGroupCasesDto;
    try {
      ({ data } = await v2HttpClient.get<DebtGroupCasesDto>(
        `${debtPath(direction)}/cases`,
        { params: { ...toDebtListParams(query, filter), groupKey } },
      ));
    } catch (error) {
      // Nhóm không có nợ ở chiều này (ví dụ xe chỉ có phải thu): coi như rỗng.
      if (isNotFound(error)) return { items: [], total: 0, extra: null };
      throw error;
    }
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
      extra: data.extraData,
    };
  },
  analytics: async (groupBy) => {
    const { data } = await v2HttpClient.get<
      V2OverviewResponse<Record<string, unknown> & DebtAnalytics>
    >(`${DEBTS_GARAGE_BASE}/overview`, { params: { groupBy } });
    return data.sections ?? (data as unknown as DebtAnalytics);
  },
  horizonCases: async (horizon, query, groupBy) => {
    const { data } = await v2HttpClient.get<DebtHorizonCasesDto>(
      `${DEBTS_GARAGE_BASE}/overview/time-horizons/${horizon}/cases`,
      { params: toDebtHorizonParams(query, groupBy) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summary: data.extraData.summary,
    };
  },
  excessCases: async (kind, query) => {
    const { data } = await v2HttpClient.get<DebtExcessCasesDto>(
      `${DEBTS_GARAGE_BASE}/overview/excess/${kind}/cases`,
      { params: toDebtHorizonParams(query) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summary: data.extraData.summary,
    };
  },
};

/** Phiếu thu/chi đã phân bổ vào khoản nợ của một nhóm và một bên (popup ô theo bên). */
export const fetchDebtGroupAllocations = async (
  direction: DebtDirection,
  groupBy: DebtGroupBy,
  groupKey: string,
  party: DebtPartyKey,
): Promise<DebtGroupAllocation[]> => {
  const { data } = await v2HttpClient.get<DebtGroupAllocation[]>(
    `${debtPath(direction)}/allocations`,
    { params: { groupBy, groupKey, party } },
  );
  return Array.isArray(data) ? data : [];
};
