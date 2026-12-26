import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { postV2Multipart } from "@/v2/shared/api/v2Multipart";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  V2FetchOptionsParams,
  V2FilterOption,
  V2SummaryMetric,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import type {
  AssetCategory,
  AssetCount,
  AssetCountDetail,
  AssetCountLine,
  AssetDescription,
  AssetMovement,
  AssetReport,
  FixedAsset,
  FixedAssetDetail,
  MovementPayload,
  OpeningImportPreview,
  OpeningPayload,
  PutInUsePayload,
  RunPreview,
} from "../domain/fixedAssets.types";

const BASE = "/api/v2/fixed-assets-finance";
const OPTIONS_PAGE_SIZE = 20;
const IMPORT_TIMEOUT_MS = 120_000;

const json = (value: object) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

export const toAssetListParams = (query: V2TableQuery) => ({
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
  date_ranges: json(query.dateRanges),
  summary_keys: toSummaryKeysParam(query),
});

type ListResult<T> = V2PaginatedResponse<T> & {
  summaries?: Record<string, V2SummaryMetric | null>;
};

const list = async <T>(path: string, query: V2TableQuery) => {
  const { data } = await v2HttpClient.get<ListResult<T>>(`${BASE}/${path}`, {
    params: toAssetListParams(query),
  });
  return {
    items: data.items,
    total: data.pagination.total,
    summaries: data.summaries,
  };
};

const get = async <T>(path: string, params?: object): Promise<T> =>
  (await v2HttpClient.get<T>(`${BASE}/${path}`, { params })).data;
const post = async <T>(path: string, body: object = {}): Promise<T> =>
  (await v2HttpClient.post<T>(`${BASE}/${path}`, body)).data;
const patch = async <T>(path: string, body: object): Promise<T> =>
  (await v2HttpClient.patch<T>(`${BASE}/${path}`, body)).data;
const remove = async (path: string): Promise<void> => {
  await v2HttpClient.delete(`${BASE}/${path}`);
};
const blob = async (path: string, params?: object): Promise<Blob> =>
  (
    await v2HttpClient.get<Blob>(`${BASE}/${path}`, {
      params,
      responseType: "blob",
    })
  ).data;

export const fixedAssetsApi = {
  assets: (query: V2TableQuery) => list<FixedAsset>("assets", query),
  stats: () => get<Record<string, number>>("assets/stats"),
  columnOptions: async (params: V2FetchOptionsParams) =>
    toFetchOptionsResult(
      await get<V2PaginatedResponse<V2FilterOption>>("assets/column-options", {
        column: params.columnKey,
        search: params.search,
        page: params.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: params.filtersStr,
      }),
    ),
  exportAssets: (query: V2TableQuery) =>
    blob("assets/export", toAssetListParams(query)),
  asset: (id: string) => get<FixedAssetDetail>(`assets/${id}`),
  updateAsset: (id: string, body: AssetDescription) =>
    patch(`assets/${id}`, body),
  removeAsset: (id: string) => remove(`assets/${id}`),
  putInUse: (id: string, body: PutInUsePayload) =>
    post(`assets/${id}/put-in-use`, body),
  backToDraft: (id: string) => post(`assets/${id}/back-to-draft`),
  createMovement: (id: string, body: MovementPayload) =>
    post(`assets/${id}/movements`, body),

  createOpening: (body: OpeningPayload) => post("opening", body),
  openingTemplate: () => blob("opening/template"),
  importOpening: (file: File, dryRun: boolean) =>
    postV2Multipart<OpeningImportPreview>(
      `${BASE}/opening/import?dryRun=${dryRun}`,
      file,
      { timeoutMs: IMPORT_TIMEOUT_MS },
    ),

  run: (period: string) => get<RunPreview>("runs", { period }),
  postRun: (period: string, branchId: string) =>
    post("runs", { period, branchId }),
  reopenRun: (id: string, reason: string) =>
    post(`runs/${id}/reopen`, { reason }),
  report: (from: string, to: string) =>
    get<AssetReport>("report", { from, to }),

  movements: (query: V2TableQuery) => list<AssetMovement>("movements", query),
  cancelMovement: (id: string, reason: string) =>
    post(`movements/${id}/cancel`, { reason }),

  counts: () => get<AssetCount[]>("counts"),
  count: (id: string) => get<AssetCountDetail>(`counts/${id}`),
  createCount: (body: {
    branchId?: string;
    countDate: string;
    note: string | null;
  }) => post<{ id: string }>("counts", body),
  saveCountLines: (
    id: string,
    lines: Pick<AssetCountLine, "id" | "result" | "note">[],
  ) => patch(`counts/${id}/lines`, { lines }),
  closeCount: (id: string) => post(`counts/${id}/close`),
  removeCount: (id: string) => remove(`counts/${id}`),

  categories: () => get<AssetCategory[]>("categories"),
  saveCategory: (id: string | null, body: Omit<AssetCategory, "id">) =>
    id ? patch(`categories/${id}`, body) : post("categories", body),
  removeCategory: (id: string) => remove(`categories/${id}`),
};
