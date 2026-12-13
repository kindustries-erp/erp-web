import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationPanel } from "./ReconciliationPanel";

const meta: Meta<typeof ReconciliationPanel> = {
  title: "V2/Core/Reconciliation/ReconciliationPanel",
  component: ReconciliationPanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    canUpdate: true,
    accounts: [{ value: "a1", label: "VCB 0123456789" }],
    defaultFrom: "2026-01-01",
    defaultTo: "2026-01-31",
    port: {
      queryKey: ["story", "reconciliation"],
      exportFile: async () => undefined,
      preview: async () => ({ batchId: "b1", changes: [], errors: [] }),
      apply: async () => ({ applied: 0 }),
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

type Story = StoryObj<typeof ReconciliationPanel>;

export const Default: Story = {};
