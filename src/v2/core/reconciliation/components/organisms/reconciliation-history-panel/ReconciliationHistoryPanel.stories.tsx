import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationHistoryPanel } from "./ReconciliationHistoryPanel";

const meta: Meta<typeof ReconciliationHistoryPanel> = {
  title: "V2/Core/Reconciliation/ReconciliationHistoryPanel",
  component: ReconciliationHistoryPanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    canRevert: true,
    port: {
      queryKey: ["story-history"],
      history: async () => ({
        items: [],
        pagination: { page: 1, totalPages: 0, total: 0 },
      }),
      downloadFile: async () => undefined,
      revert: async () => ({ revertable: [], skipped: [] }),
      onDataChanged: () => undefined,
    },
  },
};
export default meta;

export const Empty: StoryObj<typeof ReconciliationHistoryPanel> = {};
