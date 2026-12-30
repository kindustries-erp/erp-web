import type { V2OverviewResponse, V2StatsResponse } from "@/v2/shared/types";
import type { CashflowPartnerSuggestion } from "@/v2/core/cashflow-vouchers";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import {
  TableSortState,
  type V2FilterOption,
  type V2FetchOptionsParams,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import type {
  GarageCashflowAllocation,
  GarageCashflowCreatePayload,
  GarageCashflowDashboard,
  GarageCashflowDebtLine,
  GarageCashflowDuplicateQuery,
  GarageCashflowDuplicateResult,
  GarageCashflowListFilter,
  GarageCashflowListResultDto,
  GarageCashflowRow,
  GarageCashflowUpdatePayload,
} from "./dtos/garageCashflow.dto";

export const GARAGE_CASHFLOW_ROOT = "/api/v2/cashflow-garage";
export const GARAGE_CASHFLOW_BASE = `${GARAGE_CASHFLOW_ROOT}/vouchers`;
const OPTIONS_PAGE_SIZE = 20;
const PARTNER_LIMIT = 8;

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

/** Bộ lọc ngoài bảng → tham số API (bỏ khóa rỗng). */
export const toGarageCashflowFilterParams = (
  filter: GarageCashflowListFilter = {},
) => ({
  voucherType: filter.voucherType || undefined,
  status: filter.status || undefined,
  overdueBucket: filter.overdueBucket || undefined,
  date_from: filter.dateFrom || undefined,
  date_to: filter.dateTo || undefined,
});

/** Query bảng V2 + bộ lọc ngoài bảng → tham số list. Khóa cột của bảng trùng khóa API. */
export const toGarageCashflowListParams = (
  query: V2TableQuery,
  filter: GarageCashflowListFilter = {},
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
  ...toGarageCashflowFilterParams(filter),
});

const url = (id: string, tail = "") => `${GARAGE_CASHFLOW_BASE}/${id}${tail}`;

/**
 * Phiếu thu chi garage V2. Lệnh đọc trả thẳng dữ liệu (không bọc `data`). Lệnh ghi trả `FlowResult`:
 * `data` là dòng phiếu, `balances` là số dư nợ các phiếu dịch vụ bị ảnh hưởng.
 */
export const garageCashflowApi = {
  list: async (query: V2TableQuery, filter: GarageCashflowListFilter) => {
    const { data } = await v2HttpClient.get<GarageCashflowListResultDto>(
      GARAGE_CASHFLOW_BASE,
      { params: toGarageCashflowListParams(query, filter) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
  options: async (params: V2FetchOptionsParams) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${GARAGE_CASHFLOW_BASE}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
      },
    });
    return toFetchOptionsResult(data);
  },
  dashboard: async (
    dateFrom?: string,
    dateTo?: string,
  ): Promise<GarageCashflowDashboard> => {
    const { data } = await v2HttpClient.get<
      V2OverviewResponse<Pick<GarageCashflowDashboard, "months">>
    >(`${GARAGE_CASHFLOW_ROOT}/overview`, {
      params: {
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      },
    });
    return {
      ...(data.metrics as unknown as GarageCashflowDashboard),
      months: data.sections?.months,
    };
  },
  stats: async (
    dateFrom?: string,
    dateTo?: string,
  ): Promise<GarageCashflowDashboard> => {
    const { data } = await v2HttpClient.get<V2StatsResponse>(
      `${GARAGE_CASHFLOW_ROOT}/stats`,
      {
        params: {
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
        },
      },
    );
    return {
      ...(data.metrics as Omit<
        GarageCashflowDashboard,
        "voucherCount" | "months"
      >),
      voucherCount: data.total ?? 0,
    };
  },
  get: async (id: string) =>
    (await v2HttpClient.get<GarageCashflowRow>(url(id))).data,
  getByCode: async (code: string) =>
    (
      await v2HttpClient.get<GarageCashflowRow>(
        `${GARAGE_CASHFLOW_BASE}/by-code/${encodeURIComponent(code)}`,
      )
    ).data,
  allocations: async (id: string) =>
    (
      await v2HttpClient.get<GarageCashflowAllocation[]>(
        url(id, "/allocations"),
      )
    ).data,
  /** Các khoản nợ của một phiếu dịch vụ; có `voucherId` thì còn nợ là số trước khi có phiếu đó. */
  caseDebtLines: async (caseId: string, voucherId?: string) =>
    (
      await v2HttpClient.get<GarageCashflowDebtLine[]>(
        `${GARAGE_CASHFLOW_BASE}/case-debt-lines`,
        { params: { caseId, voucherId } },
      )
    ).data,
  duplicateCheck: async (q: GarageCashflowDuplicateQuery) =>
    (
      await v2HttpClient.get<GarageCashflowDuplicateResult>(
        `${GARAGE_CASHFLOW_BASE}/duplicate-check`,
        { params: q },
      )
    ).data,
  create: (payload: GarageCashflowCreatePayload) =>
    flowRequest<GarageCashflowRow>({
      url: GARAGE_CASHFLOW_BASE,
      body: payload,
    }),
  update: (id: string, payload: GarageCashflowUpdatePayload) =>
    flowRequest<GarageCashflowRow>({
      url: url(id),
      method: "PATCH",
      body: payload,
    }),
  changeStatus: (id: string, status: "APPROVED" | "PAID") =>
    flowRequest<GarageCashflowRow>({
      url: url(id, "/status"),
      body: { status },
    }),
  /** Danh bạ đối tượng: tìm theo tên (không dấu) hoặc đầu số TK; rỗng thì trả đối tượng hay dùng. */
  partners: async (search: string, limit = PARTNER_LIMIT) =>
    (
      await v2HttpClient.get<CashflowPartnerSuggestion[]>(
        `${GARAGE_CASHFLOW_BASE}/partners`,
        { params: { search: search.trim() || undefined, limit } },
      )
    ).data ?? [],
  /** `dryRun`: chỉ tính những gì sẽ bị gỡ, không ghi. */
  cancel: (id: string, dryRun = false) =>
    flowRequest<GarageCashflowRow>({
      url: url(id, "/cancel"),
      ...(dryRun ? { body: { dryRun } } : {}),
    }),
};
