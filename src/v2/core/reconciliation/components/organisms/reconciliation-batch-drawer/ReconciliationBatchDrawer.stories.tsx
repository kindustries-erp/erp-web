import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationBatchDrawer } from "./ReconciliationBatchDrawer";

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

const meta: Meta<typeof ReconciliationBatchDrawer> = {
  title: "V2/Core/Reconciliation/ReconciliationBatchDrawer",
  component: ReconciliationBatchDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    onClose: () => undefined,
    batch,
    port: {
      queryKey: ["story-batch"],
      detail: async () => ({
        ...batch,
        changes: [
          {
            id: "c1",
            kind: "LINK_ADD",
            entityCode: "SK-016",
            linkCode: "HD-1230",
            field: null,
            before: "0.00",
            current: "0.00",
            after: "6000000.00",
            beforeLabel: null,
            currentLabel: null,
            afterLabel: null,
            conflict: false,
            applied: true,
          },
        ],
      }),
    },
  },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationBatchDrawer> = {};
