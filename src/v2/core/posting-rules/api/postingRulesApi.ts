import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2FetchOptionsParams,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import {
  toPostingRulePayload,
  type PostingRule,
  type PostingRuleFormValue,
} from "../domain/postingRule";
import type { PostingRuleCoverageItem } from "../domain/ruleLookup";

const BASE = "/api/v2/posting-rules-finance";
const OPTIONS_PAGE_SIZE = 20;
/** Bảng quy tắc nhỏ: nạp một lần để tra theo phân loại */
const ALL_RULES_PAGE_SIZE = 500;

const json = (value: object) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

export const toPostingRulesListParams = (query: V2TableQuery) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort:
    query.sorts
      .map((s) => (s.direction === "desc" ? `-${s.columnKey}` : s.columnKey))
      .join(",") || undefined,
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
});

interface Envelope {
  data: PostingRule;
}

export const postingRulesV2Api = {
  list: async (query: V2TableQuery) => {
    const { data } = await v2HttpClient.get<{
      items: PostingRule[];
      pagination?: { total: number };
    }>(BASE, { params: toPostingRulesListParams(query) });
    return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
  },
  columnOptions: async (params: V2FetchOptionsParams) => {
    const { data } = await v2HttpClient.get<{
      items: { value: string; label: string }[];
      pagination: { page: number; totalPages: number; total: number };
    }>(`${BASE}/column-options`, {
      params: {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: params.filtersStr,
      },
    });
    const { page, totalPages, total } = data.pagination;
    return {
      items: data.items,
      total,
      next: page < totalPages ? page + 1 : null,
    };
  },
  listAll: async () => {
    const { data } = await v2HttpClient.get<{ items: PostingRule[] }>(BASE, {
      params: { page: 1, pageSize: ALL_RULES_PAGE_SIZE },
    });
    return data.items ?? [];
  },
  coverage: async () => {
    const { data } = await v2HttpClient.get<{
      data: PostingRuleCoverageItem[];
    }>(`${BASE}/coverage`);
    return data.data ?? [];
  },
  get: async (id: string) => {
    const { data } = await v2HttpClient.get<Envelope>(`${BASE}/${id}`);
    return data.data;
  },
  save: async (id: string | null, form: PostingRuleFormValue) => {
    const payload = toPostingRulePayload(form);
    const { data } = id
      ? await v2HttpClient.patch<Envelope>(`${BASE}/${id}`, payload)
      : await v2HttpClient.post<Envelope>(BASE, payload);
    return data.data;
  },
  remove: async (id: string) => {
    await v2HttpClient.delete(`${BASE}/${id}`);
  },
};

/** Danh mục phân loại hóa đơn (chưa có API v2) */
export const fetchInvoiceCategories = async () => {
  const { data } = await v2HttpClient.get<
    { id: string; code: string; name: string; isActive?: boolean }[]
  >("/api/v1/module-config/categories", { params: { moduleKey: "INVOICE" } });
  return data ?? [];
};
