import type {
  InvoiceListResponseDto,
  InvoicePartnerDebt,
} from "@/v2/core/invoices";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2FetchOptionsParams,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import {
  debtDirection,
  type InvoiceDebtPartnerType,
} from "../domain/entities/invoiceDebt";
import type {
  InvoiceDebtColumnOptionsDto,
  InvoiceDebtListResultDto,
} from "./dtos/invoiceDebt.dto";

export const INVOICE_DEBTS_BASE = "/api/v2/invoice-debts-finance";
const INVOICES_BASE = "/api/v2/invoices";
const OPTIONS_PAGE_SIZE = 20;

const json = (value: Record<string, unknown>) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

export const toInvoiceDebtsListParams = (
  query: V2TableQuery,
  partnerType: InvoiceDebtPartnerType,
) => ({
  partner_type: partnerType,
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
  column_filters: json(query.columnFilters),
  column_search: json(query.columnSearch),
  column_operators: json(query.columnOperators),
  date_ranges: json(query.dateRanges),
  summary_keys: toSummaryKeysParam(query),
});

export interface PartnerDebtScope {
  taxCode: string;
  partnerType: InvoiceDebtPartnerType;
}

const toScopeParams = (scope: PartnerDebtScope) => ({
  partner_tax_code: scope.taxCode,
  direction: debtDirection(scope.partnerType),
});

/** Công nợ V2. Chi nhánh đang xem do `v2HttpClient` gắn vào header, không truyền ở đây. */
export const invoiceDebtsV2Api = {
  list: async (query: V2TableQuery, partnerType: InvoiceDebtPartnerType) => {
    const { data } = await v2HttpClient.get<InvoiceDebtListResultDto>(
      INVOICE_DEBTS_BASE,
      { params: toInvoiceDebtsListParams(query, partnerType) },
    );
    return data;
  },
  options: async (
    params: V2FetchOptionsParams,
    partnerType: InvoiceDebtPartnerType,
  ) => {
    const { data } = await v2HttpClient.get<InvoiceDebtColumnOptionsDto>(
      `${INVOICE_DEBTS_BASE}/column-options`,
      {
        params: {
          partner_type: partnerType,
          column: params.columnKey,
          search: params.search || undefined,
          page: params.pageParam,
          pageSize: OPTIONS_PAGE_SIZE,
          filters: params.filtersStr,
        },
      },
    );
    return toFetchOptionsResult(data);
  },
  /** Tuổi nợ và biến động theo tháng của một đối tác. */
  partnerDebt: async (scope: PartnerDebtScope): Promise<InvoicePartnerDebt> => {
    const { data } = await v2HttpClient.get<InvoicePartnerDebt>(
      `${INVOICES_BASE}/partner-debt-analytics`,
      { params: toScopeParams(scope) },
    );
    return data;
  },
  /** Hóa đơn của một đối tác, mới nhất trước. */
  partnerInvoices: async (
    scope: PartnerDebtScope,
    page: number,
    pageSize: number,
  ): Promise<InvoiceListResponseDto> => {
    const { data } = await v2HttpClient.get<InvoiceListResponseDto>(
      INVOICES_BASE,
      {
        params: {
          ...toScopeParams(scope),
          page,
          pageSize,
          sort: "-invoiceDate",
        },
      },
    );
    return data;
  },
};
