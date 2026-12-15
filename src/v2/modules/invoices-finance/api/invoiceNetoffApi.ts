import type {
  NetoffAllocationItem,
  NetoffCandidate,
  NetoffLineInput,
  NetoffSource,
} from "@/v2/core/netoff";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const NETOFF_BASE = "/api/v2/netoff-flow-finance";
const SUGGESTION_LIMIT = 20;

interface AllocationDto {
  id: string;
  sourceId: string;
  code: string;
  transDate: string | null;
  description: string;
  amount: number;
  origin: string;
  canReverse: boolean;
  sourceRemaining: number;
}

interface AllocationsResponseDto {
  items: AllocationDto[];
  extraData: {
    targetId: string;
    hiddenAmount: number;
    code: string;
    direction: "IN" | "OUT";
    total: number;
    used: number;
    remaining: number;
    blockedReason: string | null;
  };
}

interface SourceSuggestionDto {
  sourceId: string;
  code: string;
  transDate: string;
  description: string;
  partnerName: string | null;
  remaining: number;
  reasons: string[];
}

export interface InvoiceNetoffDetail {
  /** Phía hóa đơn: số tiền, đã cấn, còn phải cấn. */
  source: NetoffSource;
  /** Mỗi dòng là một phân bổ; `targetId` là id dòng tiền. */
  items: NetoffAllocationItem[];
  /** Phần cấn từ dòng tiền người dùng không được xem. */
  hiddenAmount: number;
}

export interface InvoiceNetoffCommand {
  invoiceId: string;
  /** `targetId` là id dòng tiền, theo phía hóa đơn của panel. */
  lines: NetoffLineInput[];
  /** Phân bổ cũ cần đảo trong cùng lệnh (đổi số tiền). */
  reversalIds?: string[];
}

const toDetail = ({
  items,
  extraData,
}: AllocationsResponseDto): InvoiceNetoffDetail => ({
  source: {
    id: extraData.targetId,
    code: extraData.code,
    direction: extraData.direction,
    amount: extraData.total,
    used: extraData.used,
    remaining: extraData.remaining,
    blockedReason: extraData.blockedReason,
    journalPosted: false,
  },
  items: items.map((item) => ({
    id: item.id,
    targetId: item.sourceId,
    code: item.code,
    issueDate: item.transDate?.slice(0, 10) ?? null,
    partnerName: item.description || null,
    totalAmount: item.amount,
    invoiceRemaining: item.sourceRemaining,
    amount: item.amount,
    origin: item.origin,
    readOnly: !item.canReverse,
  })),
  hiddenAmount: extraData.hiddenAmount,
});

/** Cấn trừ của hóa đơn đi qua cùng orchestration với sao kê V2. */
export const invoiceNetoffApi = {
  detail: async (invoiceId: string) =>
    toDetail(
      (
        await v2HttpClient.get<AllocationsResponseDto>(
          `${NETOFF_BASE}/targets/${invoiceId}/allocations`,
        )
      ).data,
    ),
  suggestions: async (
    invoiceId: string,
    search: string,
  ): Promise<NetoffCandidate[]> => {
    const { data } = await v2HttpClient.get<{ items: SourceSuggestionDto[] }>(
      `${NETOFF_BASE}/targets/${invoiceId}/suggestions`,
      { params: { search: search || undefined, limit: SUGGESTION_LIMIT } },
    );
    return (data.items ?? []).map((item) => ({
      targetId: item.sourceId,
      code: item.code,
      issueDate: item.transDate?.slice(0, 10) ?? null,
      partnerName:
        [item.partnerName, item.description].filter(Boolean).join(" · ") ||
        null,
      remaining: item.remaining,
      reasons: item.reasons,
    }));
  },
  allocate: async (command: InvoiceNetoffCommand, idempotencyKey: string) => {
    await v2HttpClient.post(
      `${NETOFF_BASE}/allocations`,
      {
        lines: command.lines.map((line) => ({
          sourceId: line.targetId,
          targetType: "INVOICE",
          targetId: command.invoiceId,
          amount: line.amount,
        })),
        reversalIds: command.reversalIds,
      },
      { headers: { "Idempotency-Key": idempotencyKey } },
    );
  },
  reverse: async (allocationId: string) => {
    await v2HttpClient.post(
      `${NETOFF_BASE}/allocations/${allocationId}/reverse`,
      {},
    );
  },
};
