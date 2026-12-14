import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2FetchOptionsParams,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  ApproveResult,
  JournalEntry,
  JournalStatus,
  SyncResult,
  SyncSource,
} from "../domain/journalEntry";

const BASE = "/api/v2/journal-entries-finance";
const FLOW = "/api/v2/posting-flow-finance";
const OPTIONS_PAGE_SIZE = 20;

const json = (value: object) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

export const toJournalListParams = (
  query: V2TableQuery,
  status?: JournalStatus,
) => ({
  page: query.page,
  pageSize: query.pageSize,
  status,
  search: query.search?.trim() || undefined,
  sort:
    query.sorts
      .map((s) => (s.direction === "desc" ? `-${s.columnKey}` : s.columnKey))
      .join(",") || undefined,
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  summary_keys: "totalAmount",
});

export interface SyncInput {
  sourceType: SyncSource;
  dateFrom: string;
  dateTo: string;
}

export const journalEntriesV2Api = {
  list: async (query: V2TableQuery, status?: JournalStatus) => {
    const { data } = await v2HttpClient.get<{
      items: JournalEntry[];
      pagination?: { total: number };
      summaries?: Record<string, V2SummaryMetric | null>;
    }>(BASE, { params: toJournalListParams(query, status) });
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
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
  get: async (id: string) => {
    const { data } = await v2HttpClient.get<{ data: JournalEntry }>(
      `${BASE}/${id}`,
    );
    return data.data;
  },
  update: async (id: string, payload: object) => {
    await v2HttpClient.patch(`${BASE}/${id}`, payload);
  },
  remove: async (id: string) => {
    await v2HttpClient.delete(`${BASE}/${id}`);
  },
  sync: async (input: SyncInput) => {
    const { data } = await v2HttpClient.post<{ data: SyncResult }>(
      `${FLOW}/sync`,
      input,
    );
    return data.data;
  },
  approve: async (ids: string[], acceptStale = false) => {
    const { data } = await v2HttpClient.post<{ data: ApproveResult[] }>(
      `${FLOW}/approve`,
      { ids, acceptStale },
    );
    return data.data;
  },
  reject: async (id: string, reason: string) => {
    await v2HttpClient.post(`${FLOW}/reject/${id}`, { reason });
  },
  cancel: async (id: string, reason: string) => {
    await v2HttpClient.post(`${FLOW}/cancel/${id}`, { reason });
  },
};
