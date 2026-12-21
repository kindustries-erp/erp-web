import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffDraftLine,
  NetoffHistoryItem,
  NetoffPartnerOverview,
  NetoffSource,
} from "@/v2/core/netoff";
import { flowRequest } from "@/v2/shared/api/flowResult";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const CASHFLOW_NETOFF_BASE = "/api/v2/netoff-flow-finance";
const SUGGESTION_LIMIT = 20;

export interface CashflowNetoffDetail {
  source: NetoffSource;
  items: NetoffAllocationItem[];
}

export interface CashflowNetoffCommand {
  sourceId: string;
  lines: { targetId: string; amount: number }[];
  /** Phân bổ cũ cần đảo trong cùng lệnh (đổi số tiền). */
  reversalIds?: string[];
}

interface SuggestionDto extends Omit<NetoffCandidate, "targetId"> {
  invoiceId: string;
}

interface PartnerResponseDto {
  items: {
    invoiceId: string;
    code: string;
    remaining: number;
    proposed: number;
  }[];
  extraData: {
    partner: { id: string; name: string; taxCode: string | null } | null;
    openTotal: number;
    openCount: number;
    unallocated: number | null;
    otherPartnerCodes: string[];
  };
}

export interface CashflowNetoffPartner {
  /** `null` khi dòng tiền chưa gắn đối tượng. */
  overview: NetoffPartnerOverview | null;
  /** Đề xuất phân bổ cũ nhất trước, do server tính. */
  proposal: NetoffDraftLine[];
}

const source = (id: string) => `${CASHFLOW_NETOFF_BASE}/sources/${id}`;

const toBody = (command: CashflowNetoffCommand) => ({
  lines: command.lines.map((line) => ({
    ...line,
    sourceId: command.sourceId,
    targetType: "INVOICE",
  })),
  reversalIds: command.reversalIds,
});

/** Cấn trừ thật: trừ công nợ hóa đơn và sinh lại bút toán của dòng tiền. */
export const cashflowNetoffApi = {
  detail: async (sourceId: string) =>
    (await v2HttpClient.get<CashflowNetoffDetail>(source(sourceId))).data,
  suggestions: async (
    sourceId: string,
    search: string,
  ): Promise<NetoffCandidate[]> => {
    const { data } = await v2HttpClient.get<{ items: SuggestionDto[] }>(
      `${source(sourceId)}/suggestions`,
      { params: { search: search || undefined, limit: SUGGESTION_LIMIT } },
    );
    return (data.items ?? []).map(({ invoiceId, ...item }) => ({
      ...item,
      targetId: invoiceId,
    }));
  },
  partner: async (sourceId: string): Promise<CashflowNetoffPartner> => {
    const { data } = await v2HttpClient.get<PartnerResponseDto>(
      `${source(sourceId)}/partner`,
    );
    const { partner, openTotal, openCount, unallocated, otherPartnerCodes } =
      data.extraData;
    if (!partner) return { overview: null, proposal: [] };
    const { name, taxCode } = partner;
    return {
      overview: {
        name,
        taxCode,
        openTotal,
        openCount,
        unallocated,
        otherPartnerCodes,
      },
      proposal: data.items
        .filter((item) => item.proposed > 0)
        .map((item) => ({
          targetId: item.invoiceId,
          code: item.code,
          partnerName: name,
          remaining: item.remaining,
          amount: item.proposed,
        })),
    };
  },
  history: async (sourceId: string) =>
    (
      await v2HttpClient.get<{ items: NetoffHistoryItem[] }>(
        `${source(sourceId)}/history`,
      )
    ).data.items ?? [],
  /** Chạy thử trên server: số dư sau lệnh và lỗi, không ghi gì. */
  preview: (command: CashflowNetoffCommand) =>
    flowRequest<unknown>({
      url: `${CASHFLOW_NETOFF_BASE}/allocations`,
      body: { ...toBody(command), dryRun: true },
    }),
  allocate: (command: CashflowNetoffCommand) =>
    flowRequest<unknown>({
      url: `${CASHFLOW_NETOFF_BASE}/allocations`,
      body: toBody(command),
    }),
  reverse: (allocationId: string) =>
    flowRequest<unknown>({
      url: `${CASHFLOW_NETOFF_BASE}/allocations/${allocationId}/reverse`,
    }),
};
