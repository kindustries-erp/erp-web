import {
  OpexRecurrenceType,
  type OperatingExpenseApi,
  type OperatingExpenseFormValue,
  type OperatingExpenseListFilter,
  type OpexBranchRef,
  type OpexRecurrenceScope,
} from "@/v2/core/operating-expenses";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import {
  TableSortState,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import type {
  OpexGarageApplyRecurringDto,
  OpexGarageApplyRecurringResultDto,
  OpexGarageEnvelopeDto,
  OpexGarageListResultDto,
  OpexGaragePayloadDto,
} from "./dtos/operatingExpenseGarage.dto";

export const OPEX_GARAGE_BASE = "/api/v2/operating-expenses-garage";
const BRANCHES = "/api/v2/branches";
const OPTIONS_PAGE_SIZE = 20;
const BRANCH_PAGE_SIZE = 200;

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;

/** Query bảng V2 + bộ lọc ngoài bảng → tham số list. Khóa cột của bảng trùng khóa API. */
export const toOpexGarageListParams = (
  query: V2TableQuery,
  filter: OperatingExpenseListFilter = {},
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
  costGroup: filter.costGroup || undefined,
  periodFrom: filter.periodFrom || undefined,
  periodTo: filter.periodTo || undefined,
});

/** Form → body API. OJ trống gửi "0"; không lặp thì xóa hạn lặp. */
export const toOpexGaragePayload = (
  form: OperatingExpenseFormValue,
): OpexGaragePayloadDto => ({
  periodYear: form.periodYear,
  periodMonth: form.periodMonth,
  categoryKey: form.categoryKey,
  categoryName: form.categoryName.trim(),
  amount: form.amount.trim(),
  ojAmount: form.ojAmount.trim() || "0",
  note: form.note.trim() || null,
  recurrenceType: form.recurring ? OpexRecurrenceType.MONTHLY : null,
  recurrenceUntilYear: form.recurring ? form.recurrenceUntilYear : null,
  recurrenceUntilMonth: form.recurring ? form.recurrenceUntilMonth : null,
  branchIds: form.branchIds.length ? form.branchIds : undefined,
});

export const toOpexGarageApplyRecurringPayload = (
  form: OperatingExpenseFormValue,
  scope: OpexRecurrenceScope,
): OpexGarageApplyRecurringDto => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { periodYear, periodMonth, ...rest } = toOpexGaragePayload(form);
  return { ...rest, scope };
};

export const operatingExpensesGarageApi: OperatingExpenseApi = {
  list: async (query, filter) => {
    const { data } = await v2HttpClient.get<OpexGarageListResultDto>(
      OPEX_GARAGE_BASE,
      { params: toOpexGarageListParams(query, filter) },
    );
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
  options: async (params) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${OPEX_GARAGE_BASE}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: params.filtersStr,
      },
    });
    return toFetchOptionsResult(data);
  },
  get: async (id) =>
    (await v2HttpClient.get<OpexGarageEnvelopeDto>(`${OPEX_GARAGE_BASE}/${id}`))
      .data.data,
  create: async (form) =>
    (
      await v2HttpClient.post<OpexGarageEnvelopeDto>(
        OPEX_GARAGE_BASE,
        toOpexGaragePayload(form),
      )
    ).data.data,
  update: async (id, form) =>
    (
      await v2HttpClient.patch<OpexGarageEnvelopeDto>(
        `${OPEX_GARAGE_BASE}/${id}`,
        toOpexGaragePayload(form),
      )
    ).data.data,
  applyRecurring: async (id, scope, form) =>
    (
      await v2HttpClient.post<
        OpexGarageEnvelopeDto<OpexGarageApplyRecurringResultDto>
      >(
        `${OPEX_GARAGE_BASE}/${id}/apply-recurring`,
        toOpexGarageApplyRecurringPayload(form, scope),
      )
    ).data.data,
  remove: async (id) => {
    await v2HttpClient.delete(`${OPEX_GARAGE_BASE}/${id}`);
  },
  listBranches: async (): Promise<OpexBranchRef[]> => {
    const { data } = await v2HttpClient.get<{ items?: OpexBranchRef[] }>(
      BRANCHES,
      { params: { page: 1, pageSize: BRANCH_PAGE_SIZE } },
    );
    return data.items ?? [];
  },
};
