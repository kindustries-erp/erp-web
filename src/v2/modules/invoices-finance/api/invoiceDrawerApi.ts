import type {
  InvoiceColumnOptionsResponseDto,
  InvoiceDirection,
  InvoiceListResponseDto,
  InvoicePartnerDebt,
  InvoicePartnerItemsResponseDto,
  InvoicePartnerLinesResponseDto,
} from "@/v2/core/invoices";
import type { JournalEntry } from "@/v2/core/journal-entries";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { TraceabilityGraphData } from "@/v2/shared/components/organisms/v2-document-traceability";
import type {
  V2FetchOptionsParams,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { toTableParams } from "./adapters/invoiceQueryAdapter";
import type {
  InvoiceAuditEntryDto,
  InvoiceSyncDetailDto,
} from "./dtos/invoiceDrawer.dto";

const BASE = "/api/v2/invoices";
const AUDIT_TIMELINE = "/api/v2/audit-logs/INVOICE";

/** Cổng thuế trả chi tiết và XML có thể chậm: cho một hóa đơn tối đa 2 phút. */
const SYNC_TIMEOUT = 2 * 60 * 1000;

const url = (id: string, path: string) =>
  `${BASE}/${encodeURIComponent(id)}/${path}`;

export interface InvoicePartnerScope {
  taxCode: string;
  direction: InvoiceDirection;
}

/** Phạm vi bảng kê HHDV: bỏ trống `taxCode` là mọi đối tác. */
export interface InvoiceLinesScope {
  taxCode?: string;
  direction: InvoiceDirection;
}

export interface PartnerInvoicesParams extends InvoicePartnerScope {
  page: number;
  pageSize: number;
}

export const toScopeParams = (scope: InvoiceLinesScope) => ({
  partner_tax_code: scope.taxCode,
  direction: scope.direction,
});

const columnOptions = async (
  path: string,
  scope: InvoiceLinesScope,
  options: V2FetchOptionsParams,
): Promise<InvoiceColumnOptionsResponseDto> => {
  const { data } = await v2HttpClient.get<InvoiceColumnOptionsResponseDto>(
    path,
    {
      params: {
        ...toScopeParams(scope),
        column: options.columnKey,
        search: options.search || undefined,
        page: options.pageParam,
        pageSize: 20,
        filters: options.filtersStr,
      },
    },
  );
  return data;
};

/** Dữ liệu riêng của drawer hóa đơn: bút toán, chứng từ liên kết, nhật ký, đồng bộ một hóa đơn. */
export const invoiceDrawerApi = {
  /** `null` = hóa đơn chưa có bút toán */
  journalEntry: async (id: string): Promise<JournalEntry | null> => {
    const { data } = await v2HttpClient.get<{ data: JournalEntry | null }>(
      url(id, "journal-entry"),
    );
    return data.data;
  },

  traceability: async (id: string): Promise<TraceabilityGraphData> => {
    const { data } = await v2HttpClient.get<{ data: TraceabilityGraphData }>(
      url(id, "traceability"),
    );
    return data.data;
  },

  timeline: async (id: string): Promise<InvoiceAuditEntryDto[]> => {
    const { data } = await v2HttpClient.get<{ items: InvoiceAuditEntryDto[] }>(
      `${AUDIT_TIMELINE}/${encodeURIComponent(id)}/timeline`,
    );
    return data.items ?? [];
  },

  partnerInvoices: async (
    params: PartnerInvoicesParams,
  ): Promise<InvoiceListResponseDto> => {
    const { data } = await v2HttpClient.get<InvoiceListResponseDto>(BASE, {
      params: {
        ...toScopeParams(params),
        page: params.page,
        pageSize: params.pageSize,
        sort: "-invoiceDate",
      },
    });
    return data;
  },

  /** Dòng hàng của mọi hóa đơn cùng chiều, có `taxCode` thì chỉ của đối tác đó */
  partnerLines: async (
    scope: InvoiceLinesScope,
    query: V2TableQuery,
  ): Promise<InvoicePartnerLinesResponseDto> => {
    const { data } = await v2HttpClient.get<InvoicePartnerLinesResponseDto>(
      `${BASE}/lines`,
      { params: { ...toTableParams(query), ...toScopeParams(scope) } },
    );
    return data;
  },

  /** Cùng phạm vi với `partnerLines`, gom theo mã hàng, tên hàng và ĐVT */
  partnerItems: async (
    scope: InvoiceLinesScope,
    query: V2TableQuery,
  ): Promise<InvoicePartnerItemsResponseDto> => {
    const { data } = await v2HttpClient.get<InvoicePartnerItemsResponseDto>(
      `${BASE}/lines/items`,
      { params: { ...toTableParams(query), ...toScopeParams(scope) } },
    );
    return data;
  },

  partnerLineOptions: (
    scope: InvoiceLinesScope,
    options: V2FetchOptionsParams,
  ) => columnOptions(`${BASE}/lines/column-options`, scope, options),

  partnerItemOptions: (
    scope: InvoiceLinesScope,
    options: V2FetchOptionsParams,
  ) => columnOptions(`${BASE}/lines/items/column-options`, scope, options),

  partnerDebt: async (
    scope: InvoicePartnerScope,
  ): Promise<InvoicePartnerDebt> => {
    const { data } = await v2HttpClient.get<InvoicePartnerDebt>(
      `${BASE}/partner-debt-analytics`,
      { params: toScopeParams(scope) },
    );
    return data;
  },

  syncDetail: async (id: string): Promise<InvoiceSyncDetailDto> => {
    const { data } = await v2HttpClient.post<{ data: InvoiceSyncDetailDto }>(
      url(id, "sync-detail"),
      {},
      { timeout: SYNC_TIMEOUT },
    );
    return data.data;
  },
};
