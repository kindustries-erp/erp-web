import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffSource,
} from "@/v2/core/netoff";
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

const source = (id: string) => `${CASHFLOW_NETOFF_BASE}/sources/${id}`;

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
  allocate: async (command: CashflowNetoffCommand, idempotencyKey: string) => {
    await v2HttpClient.post(
      `${CASHFLOW_NETOFF_BASE}/allocations`,
      {
        lines: command.lines.map((line) => ({
          ...line,
          sourceId: command.sourceId,
          targetType: "INVOICE",
        })),
        reversalIds: command.reversalIds,
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
  },
  reverse: async (allocationId: string) => {
    await v2HttpClient.post(
      `${CASHFLOW_NETOFF_BASE}/allocations/${allocationId}/reverse`,
      {},
    );
  },
};
