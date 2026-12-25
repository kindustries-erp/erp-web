import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2FetchOptionsParams,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import type { GarageItem, GarageItemFormValue } from "../domain/garageItem";
import { canOutsourceGarageItem } from "../domain/garageItemRules";
import type {
  GarageItemEnvelopeDto,
  GarageItemListResultDto,
  GarageItemPayloadDto,
  ColumnOptionsResultDto,
} from "./dtos/garageItem.dto";

const BASE = "/api/v2/items-garage";
const OPTIONS_PAGE_SIZE = 20;

export const toGarageItemsListParams = (query: V2TableQuery) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort: query.sorts.length
    ? query.sorts
        .map((sort) =>
          sort.direction === "desc" ? `-${sort.columnKey}` : sort.columnKey,
        )
        .join(",")
    : undefined,
  column_filters: Object.keys(query.columnFilters).length
    ? JSON.stringify(query.columnFilters)
    : undefined,
  column_search: Object.keys(query.columnSearch).length
    ? JSON.stringify(query.columnSearch)
    : undefined,
  column_operators: Object.keys(query.columnOperators).length
    ? JSON.stringify(query.columnOperators)
    : undefined,
  date_ranges: Object.keys(query.dateRanges).length
    ? JSON.stringify(query.dateRanges)
    : undefined,
  summary_keys: toSummaryKeysParam(query),
  // Trang danh mục quản lý cả món chỉ có trên hóa đơn (ô chọn hàng thì API mặc định ẩn)
  invoiceOnly: "include" as const,
});

/** Form sang payload. Trống nhóm hoặc đơn giá thì gửi `null` để xóa giá trị đang lưu. */
export const toGarageItemPayload = (
  form: GarageItemFormValue,
): GarageItemPayloadDto => ({
  itemCode: form.itemCode.trim() || undefined,
  itemName: form.itemName.trim(),
  unit: form.unit.trim() || undefined,
  itemType: form.itemType || undefined,
  itemGroup: form.itemGroup.trim() || null,
  isOutsourced: canOutsourceGarageItem(form.itemType) && form.isOutsourced,
  unitPrice: form.unitPrice,
  purchasePrice: form.purchasePrice,
  inventoryAccountId: form.inventoryAccountId,
  revenueAccountId: form.revenueAccountId,
  cogsAccountId: form.cogsAccountId,
});

export const garageItemsV2Api = {
  list: async (query: V2TableQuery) => {
    const { data } = await v2HttpClient.get<GarageItemListResultDto>(BASE, {
      params: toGarageItemsListParams(query),
    });
    return {
      items: data.items ?? [],
      total: data.pagination?.total ?? 0,
      summaries: data.summaries,
    };
  },
  options: async (params: V2FetchOptionsParams) => {
    const { data } = await v2HttpClient.get<ColumnOptionsResultDto>(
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
    return data;
  },
  get: async (id: string): Promise<GarageItem> => {
    const { data } = await v2HttpClient.get<GarageItemEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return data.data as GarageItem;
  },
  create: async (form: GarageItemFormValue) => {
    const { data } = await v2HttpClient.post<GarageItemEnvelopeDto>(
      BASE,
      toGarageItemPayload(form),
    );
    return data.data as GarageItem;
  },
  update: async (id: string, form: GarageItemFormValue) => {
    const { data } = await v2HttpClient.patch<GarageItemEnvelopeDto>(
      `${BASE}/${id}`,
      toGarageItemPayload(form),
    );
    return data.data as GarageItem;
  },
  remove: async (id: string) => {
    const { data } = await v2HttpClient.delete<GarageItemEnvelopeDto>(
      `${BASE}/${id}`,
    );
    return data.data as GarageItem;
  },
};
