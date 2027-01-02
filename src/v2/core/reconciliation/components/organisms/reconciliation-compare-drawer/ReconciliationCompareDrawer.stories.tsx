import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationCompareDrawer } from "./ReconciliationCompareDrawer";

const batch = {
  id: "b2",
  kind: "UPLOAD" as const,
  status: "APPLIED" as const,
  dateFrom: "2027-01-01",
  dateTo: "2027-01-31",
  fileName: null,
  channel: "WEB" as const,
  changeCount: 1,
  appliedCount: 1,
  actorName: "Kế toán A",
  createdAt: "2027-01-02T01:00:00Z",
};

const meta: Meta<typeof ReconciliationCompareDrawer> = {
  title: "V2/Core/Reconciliation/ReconciliationCompareDrawer",
  component: ReconciliationCompareDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    onClose: () => undefined,
    pair: { toId: "b2", fromId: null },
    batches: [batch],
    onPairChange: () => undefined,
    port: {
      queryKey: ["story-compare"],
      compare: async () => ({
        from: { ...batch, id: "b1", createdAt: "2027-01-01T01:00:00Z" },
        to: batch,
        batches: [
          { ...batch, id: "b1", createdAt: "2027-01-01T01:00:00Z" },
          batch,
        ],
        rows: [
          {
            key: "k1",
            kind: "CHANGED",
            entityCode: "SK-015",
            linkCode: "HD-1213",
            field: null,
            money: true,
            from: "1000000.00",
            to: "2500000.00",
            fromLabel: null,
            toLabel: null,
            outsideEdit: true,
            edits: [{ batchId: "b2" }],
          },
        ],
      }),
    },
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationCompareDrawer> = {};
