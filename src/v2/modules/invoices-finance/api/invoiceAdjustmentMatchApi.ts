import type {
  InvoiceAdjustedLines,
  InvoiceDirection,
  InvoiceMatchInvoice,
  InvoiceMatchPair,
  InvoiceMatchSuggestion,
} from "@/v2/core/invoices";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const BASE = "/api/v2/invoices";
const MATCHES = `${BASE}/adjustment-matches`;
const CANDIDATE_LIMIT = 20;

/** Số cặp tối đa server nhận trong một lượt ghép. */
export const MAX_MATCH_PAIRS = 200;

export interface InvoiceMatchScope {
  direction: InvoiceDirection;
  /** Chỉ xét hóa đơn của một đối tác; bỏ trống = mọi đối tác */
  taxCode?: string;
}

interface MatchResultDto {
  matches: {
    matchId: string;
    originalInvoiceId: string;
    adjustingInvoiceId: string;
  }[];
}

/** Ghép hóa đơn điều chỉnh vào hóa đơn gốc, và dòng hàng của hóa đơn gốc sau khi ghép. */
export const invoiceAdjustmentMatchApi = {
  suggestions: async (
    scope: InvoiceMatchScope,
  ): Promise<InvoiceMatchSuggestion[]> => {
    const { data } = await v2HttpClient.get<InvoiceMatchSuggestion[]>(
      `${MATCHES}/suggestions`,
      {
        params: {
          direction: scope.direction,
          partner_tax_code: scope.taxCode || undefined,
        },
      },
    );
    return data;
  },

  candidates: async (
    adjustingId: string,
    search: string,
  ): Promise<InvoiceMatchInvoice[]> => {
    const { data } = await v2HttpClient.get<InvoiceMatchInvoice[]>(
      `${MATCHES}/candidates`,
      {
        params: {
          adjusting_id: adjustingId,
          search: search || undefined,
          limit: CANDIDATE_LIMIT,
        },
      },
    );
    return data;
  },

  adjustedLines: async (invoiceId: string): Promise<InvoiceAdjustedLines> => {
    const { data } = await v2HttpClient.get<InvoiceAdjustedLines>(
      `${BASE}/${encodeURIComponent(invoiceId)}/adjusted-lines`,
    );
    return data;
  },

  /** Chạy thử trên server: giá trị hóa đơn gốc sau khi ghép và lỗi, không ghi gì. */
  preview: (pairs: InvoiceMatchPair[]) =>
    flowRequest<MatchResultDto>({
      url: MATCHES,
      body: { pairs, dryRun: true },
    }),

  match: (pairs: InvoiceMatchPair[]) =>
    flowRequest<MatchResultDto>({ url: MATCHES, body: { pairs } }),

  cancel: (matchId: string, reason: string) =>
    flowRequest<{ cancelled: string }>({
      url: `${MATCHES}/${encodeURIComponent(matchId)}/cancel`,
      body: { reason },
    }),
};
