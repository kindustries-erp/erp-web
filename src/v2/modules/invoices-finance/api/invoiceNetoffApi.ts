import type { InvoiceNetoffItem } from "@/v2/core/invoices";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

const NETOFF_BASE = "/api/v2/netoff-flow-finance";

export interface InvoiceNetoffAllocations {
  items: InvoiceNetoffItem[];
  extraData: { targetId: string; hiddenAmount: number };
}

const newIdempotencyKey = () =>
  `inv-netoff-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Cấn trừ của hóa đơn đi qua cùng orchestration với sao kê V2. */
export const invoiceNetoffApi = {
  list: async (invoiceId: string) =>
    (
      await v2HttpClient.get<InvoiceNetoffAllocations>(
        `${NETOFF_BASE}/targets/${invoiceId}/allocations`,
      )
    ).data,
  allocate: async (
    invoiceId: string,
    items: { id: string; amount: number }[],
  ) => {
    await v2HttpClient.post(
      `${NETOFF_BASE}/allocations`,
      {
        lines: items.map((item) => ({
          sourceId: item.id,
          targetType: "INVOICE",
          targetId: invoiceId,
          amount: item.amount,
        })),
      },
      { headers: { "Idempotency-Key": newIdempotencyKey() } },
    );
  },
  reverse: async (allocationId: string) => {
    await v2HttpClient.post(
      `${NETOFF_BASE}/allocations/${allocationId}/reverse`,
      {},
    );
  },
};
