import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2FetchOptionsParams,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  ChartAccount,
  ChartAccountFormValue,
  ChartAccountGenerateResult,
  ChartAccountOption,
} from "../domain/chartAccount";
import type {
  ChartAccountColumnOptionsDto,
  ChartAccountEnvelopeDto,
  ChartAccountGenerateResultDto,
  ChartAccountListResultDto,
  ChartAccountOptionsDto,
  ChartAccountPayloadDto,
} from "./dtos/chartAccount.dto";

const BASE = "/api/v2/chart-of-accounts-management";
const OPTIONS_PAGE_SIZE = 20;
const STATUS_KEY = "isActive";

const json = (value: object) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

const withoutStatus = <T>(map: Record<string, T>) =>
  Object.fromEntries(Object.entries(map).filter(([key]) => key !== STATUS_KEY));

/** API lọc trạng thái bằng tham số `isActive`, không nhận qua `column_filters` */
export const toChartAccountsListParams = (query: V2TableQuery) => {
  const status = query.columnFilters[STATUS_KEY] ?? [];
  return {
    page: query.page,
    pageSize: query.pageSize,
    search: query.search?.trim() || undefined,
    sort:
      query.sorts
        .map((sort) =>
          sort.direction === "desc" ? `-${sort.columnKey}` : sort.columnKey,
        )
        .join(",") || undefined,
    isActive: status.length === 1 ? status[0] : undefined,
    column_filters: json(withoutStatus(query.columnFilters)),
    column_search: json(withoutStatus(query.columnSearch)),
    column_operators: json(withoutStatus(query.columnOperators)),
    date_ranges: json(query.dateRanges),
  };
};

export const toChartAccountPayload = (
  form: ChartAccountFormValue,
): ChartAccountPayloadDto => ({
  accountCode: form.accountCode.trim(),
  accountName: form.accountName.trim(),
  accountType: form.accountType,
  parentId: form.parentId,
  description: form.description.trim(),
  isActive: form.isActive,
  isSplit: form.isSplit,
});

export const chartAccountsV2Api = {
  list: async (query: V2TableQuery) => {
    const { data } = await v2HttpClient.get<ChartAccountListResultDto>(BASE, {
      params: toChartAccountsListParams(query),
    });
    return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
  },
  columnOptions: async (params: V2FetchOptionsParams) => {
    const { data } = await v2HttpClient.get<ChartAccountColumnOptionsDto>(
      `${BASE}/column-options`,
      {
        params: {
          column: params.columnKey,
          search: params.search,
          page: params.pageParam,
          pageSize: OPTIONS_PAGE_SIZE,
          filters: params.filtersStr,
        },
      },
    );
    const { page, totalPages, total } = data.pagination;
    return {
      items: data.items,
      total,
      next: page < totalPages ? page + 1 : null,
    };
  },
  /** Toàn bộ tài khoản (không phân trang), dùng cho ô chọn */
  accountOptions: async (): Promise<ChartAccountOption[]> => {
    const { data } = await v2HttpClient.get<ChartAccountOptionsDto>(
      `${BASE}/options`,
    );
    return data.items ?? [];
  },
  get: async (id: string): Promise<ChartAccount> => {
    const { data } = await v2HttpClient.get<ChartAccountEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return data.data;
  },
  create: async (form: ChartAccountFormValue) => {
    const { data } = await v2HttpClient.post<ChartAccountEnvelopeDto>(
      BASE,
      toChartAccountPayload(form),
    );
    return data.data;
  },
  update: async (id: string, form: ChartAccountFormValue) => {
    const { data } = await v2HttpClient.patch<ChartAccountEnvelopeDto>(
      `${BASE}/${id}`,
      toChartAccountPayload(form),
    );
    return data.data;
  },
  /** Sinh tài khoản con `<gốc><XX><Y>` cho tài khoản đã bật tách */
  generateChildren: async (
    id: string,
    branchIds?: string[],
  ): Promise<ChartAccountGenerateResult> => {
    const { data } = await v2HttpClient.post<ChartAccountGenerateResultDto>(
      `${BASE}/${id}/generate-children`,
      branchIds?.length ? { branchIds } : {},
    );
    return {
      items: data.items ?? [],
      created: data.extraData?.created ?? 0,
      skippedExisting: data.extraData?.skippedExisting ?? 0,
    };
  },
  remove: async (id: string) => {
    const { data } = await v2HttpClient.delete<ChartAccountEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return data.data;
  },
};
