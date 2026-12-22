import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import {
  TableSortState,
  type V2FilterOption,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import { toV2ZaloPhone } from "@/v2/shared/utils/v2Phone";
import {
  isCompanyCustomer,
  type GarageCustomerFormValue,
  type GarageCustomerRecord,
  type GarageCustomerVehicle,
} from "../domain/garageCustomer";
import type { GarageCustomerApi } from "./garageCustomerApi.type";

export const GARAGE_CUSTOMERS_BASE = "/api/v2/customers-garage";
const OPTIONS_PAGE_SIZE = 20;

interface Envelope<T> {
  message?: string;
  data: T;
}

const json = (record: object) =>
  Object.keys(record).length ? JSON.stringify(record) : undefined;
const blank = (v: string) => v.trim() || null;
const one = async <T>(p: Promise<{ data: Envelope<T> }>) => (await p).data.data;

export const toGarageCustomerListParams = (query: V2TableQuery) => ({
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
});

/**
 * Form → body API: SĐT gửi dạng `84xxxxxxxxx`, chuỗi trống gửi null.
 * Field không thuộc loại khách gửi null: cá nhân bỏ MST, loại tổ chức bỏ CCCD và ngày sinh.
 */
export const toGarageCustomerPayload = (f: GarageCustomerFormValue) => {
  const company = isCompanyCustomer(f.customerType);
  return {
    name: f.name.trim(),
    phone: toV2ZaloPhone(f.phoneLocal) ?? f.phoneLocal,
    customerType: f.customerType,
    email: blank(f.email),
    address: blank(f.address),
    birthDate: company ? null : blank(f.birthDate),
    identityNumber: company ? null : blank(f.identityNumber),
    taxCode: company ? blank(f.taxCode) : null,
    notes: blank(f.notes),
  };
};

/** Client API khách garage (endpoint riêng của họ, dùng chung cho trang khách và form phiếu). */
export const garageCustomersApi: GarageCustomerApi = {
  list: async (query) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<GarageCustomerRecord>
    >(GARAGE_CUSTOMERS_BASE, { params: toGarageCustomerListParams(query) });
    return { items: data.items ?? [], total: data.pagination?.total ?? 0 };
  },
  options: async ({ columnKey, search, pageParam, filtersStr }) => {
    const { data } = await v2HttpClient.get<
      V2PaginatedResponse<V2FilterOption>
    >(`${GARAGE_CUSTOMERS_BASE}/column-options`, {
      params: {
        column: columnKey,
        search,
        page: pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: filtersStr,
      },
    });
    return toFetchOptionsResult(data);
  },
  get: (id) =>
    one<GarageCustomerRecord>(
      v2HttpClient.get(`${GARAGE_CUSTOMERS_BASE}/${id}`),
    ),
  create: (form) =>
    one<GarageCustomerRecord>(
      v2HttpClient.post(GARAGE_CUSTOMERS_BASE, toGarageCustomerPayload(form)),
    ),
  update: (id, form) =>
    one<GarageCustomerRecord>(
      v2HttpClient.patch(
        `${GARAGE_CUSTOMERS_BASE}/${id}`,
        toGarageCustomerPayload(form),
      ),
    ),
  remove: async (id) => {
    await v2HttpClient.delete(`${GARAGE_CUSTOMERS_BASE}/${id}`);
  },
  suggest: (q, limit = 8, customerType) =>
    one<GarageCustomerRecord[]>(
      v2HttpClient.get(`${GARAGE_CUSTOMERS_BASE}/suggest`, {
        params: customerType ? { q, limit, customerType } : { q, limit },
      }),
    ),
  lookup: (phone) =>
    one<GarageCustomerRecord | null>(
      v2HttpClient.get(`${GARAGE_CUSTOMERS_BASE}/lookup`, {
        params: { phone },
      }),
    ),
  vehicles: (id) =>
    one<GarageCustomerVehicle[]>(
      v2HttpClient.get(`${GARAGE_CUSTOMERS_BASE}/${id}/vehicles`),
    ),
};
