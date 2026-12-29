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
import {
  V2_BRANCH_HEADER,
  V2_BRANCH_STRICT_HEADER,
} from "@/v2/shared/utils/v2PageBranchScope";
import { toFetchOptionsResult } from "@/v2/shared/utils/v2FetchOptionsAdapter";
import {
  debtDirection,
  type InvoiceDebtFlag,
  type InvoiceDebtPartnerType,
} from "../domain/entities/invoiceDebt";
import type {
  InvoiceDebtColumnOptionsDto,
  InvoiceDebtListResultDto,
  LedgerDebtLinesResultDto,
  PendingInvoiceListResultDto,
} from "./dtos/invoiceDebt.dto";

export const INVOICE_DEBTS_BASE = "/api/v2/invoice-debts-finance";
const INVOICES_BASE = "/api/v2/invoices";
const OPTIONS_PAGE_SIZE = 20;

const json = (value: Record<string, unknown>) =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

export const toInvoiceDebtsListParams = (
  query: V2TableQuery,
  partnerType: InvoiceDebtPartnerType,
  invoiceFlag: InvoiceDebtFlag = "",
  groupLinks = false,
) => ({
  partner_type: partnerType,
  invoice_flag: invoiceFlag || undefined,
  group_links: groupLinks ? "1" : undefined,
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

/** Đối tác trên sổ cái: khóa `id` của dòng trong danh sách, kèm bộ lọc Y đang chọn. */
export interface LedgerDebtScope {
  partnerKey: string;
  partnerType: InvoiceDebtPartnerType;
  invoiceFlag: InvoiceDebtFlag;
}

export interface PartnerDebtScope {
  taxCode: string;
  partnerType: InvoiceDebtPartnerType;
}

const toScopeParams = (scope: PartnerDebtScope) => ({
  partner_tax_code: scope.taxCode,
  direction: debtDirection(scope.partnerType),
});

const branchHeaders = (branchId: string | undefined) =>
  branchId
    ? {
        headers: {
          [V2_BRANCH_HEADER]: branchId,
          [V2_BRANCH_STRICT_HEADER]: "1",
        },
      }
    : {};

/**
 * Client công nợ V2. Bỏ trống `branchId` thì chi nhánh của trang do `v2HttpClient` gắn vào header; có
 * `branchId` thì khóa riêng các request này, dùng khi nhúng vào trang không khóa chi nhánh.
 */
export const createInvoiceDebtsApi = (branchId?: string) => ({
  list: async (
    query: V2TableQuery,
    partnerType: InvoiceDebtPartnerType,
    invoiceFlag: InvoiceDebtFlag = "",
    groupLinks = false,
  ) => {
    const { data } = await v2HttpClient.get<InvoiceDebtListResultDto>(
      INVOICE_DEBTS_BASE,
      {
        ...branchHeaders(branchId),
        params: toInvoiceDebtsListParams(
          query,
          partnerType,
          invoiceFlag,
          groupLinks,
        ),
      },
    );
    return data;
  },
  /** Số dư chờ hóa đơn: hàng mua (SUPPLIER) hoặc doanh thu (CUSTOMER). */
  pendingInvoices: async (
    query: Pick<V2TableQuery, "page" | "pageSize" | "search">,
    partnerType: InvoiceDebtPartnerType,
  ) => {
    const { data } = await v2HttpClient.get<PendingInvoiceListResultDto>(
      `${INVOICE_DEBTS_BASE}/pending-invoices`,
      {
        ...branchHeaders(branchId),
        params: {
          partner_type: partnerType,
          page: query.page,
          pageSize: query.pageSize,
          search: query.search?.trim() || undefined,
        },
      },
    );
    return data;
  },
  /** Sổ chi tiết 131/331 của một đối tác, mới nhất trước. */
  ledgerLines: async (
    scope: LedgerDebtScope,
    page: number,
    pageSize: number,
  ) => {
    const { data } = await v2HttpClient.get<LedgerDebtLinesResultDto>(
      `${INVOICE_DEBTS_BASE}/ledger-lines`,
      {
        ...branchHeaders(branchId),
        params: {
          partner_type: scope.partnerType,
          partner_key: scope.partnerKey,
          invoice_flag: scope.invoiceFlag || undefined,
          page,
          pageSize,
        },
      },
    );
    return data;
  },
  options: async (
    params: V2FetchOptionsParams,
    partnerType: InvoiceDebtPartnerType,
    invoiceFlag: InvoiceDebtFlag = "",
    groupLinks = false,
  ) => {
    const { data } = await v2HttpClient.get<InvoiceDebtColumnOptionsDto>(
      `${INVOICE_DEBTS_BASE}/column-options`,
      {
        ...branchHeaders(branchId),
        params: {
          partner_type: partnerType,
          invoice_flag: invoiceFlag || undefined,
          group_links: groupLinks ? "1" : undefined,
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
      { ...branchHeaders(branchId), params: toScopeParams(scope) },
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
        ...branchHeaders(branchId),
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
});

export type InvoiceDebtsApi = ReturnType<typeof createInvoiceDebtsApi>;
export const invoiceDebtsV2Api = createInvoiceDebtsApi();
