import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReconciliationPort } from "../../../domain/types/reconciliation.types";
import { ReconciliationPanel } from "./ReconciliationPanel";
import { useReconciliationPanel } from "./ReconciliationPanel.hook";

const port: ReconciliationPort = {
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
};

const Panel = () => (
  <ReconciliationPanel
    state={useReconciliationPanel(port)}
    canUpdate
    accounts={[{ value: "a1", label: "VCB 0123456789" }]}
    defaultFrom="2026-01-01"
    defaultTo="2026-01-31"
  />
);

const meta: Meta<typeof Panel> = {
  title: "V2/Core/Reconciliation/ReconciliationPanel",
  component: Panel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof Panel>;

export const Default: Story = {};
