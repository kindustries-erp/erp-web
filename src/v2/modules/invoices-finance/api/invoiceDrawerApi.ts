import type {
  InvoiceDirection,
  InvoiceListResponseDto,
} from "@/v2/core/invoices";
import type { JournalEntry } from "@/v2/core/journal-entries";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { TraceabilityGraphData } from "@/v2/shared/components/organisms/v2-document-traceability";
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

export interface PartnerInvoicesParams {
  taxCode: string;
  direction: InvoiceDirection;
  page: number;
  pageSize: number;
}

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
        partner_tax_code: params.taxCode,
        direction: params.direction,
        page: params.page,
        pageSize: params.pageSize,
        sort: "-invoiceDate",
      },
    });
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
