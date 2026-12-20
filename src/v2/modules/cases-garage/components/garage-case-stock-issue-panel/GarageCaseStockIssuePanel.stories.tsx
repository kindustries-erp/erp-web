import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCaseStockIssuePanel } from "./GarageCaseStockIssuePanel";

const meta: Meta<typeof GarageCaseStockIssuePanel> = {
  title: "V2/Modules/CasesGarage/GarageCaseStockIssuePanel",
  component: GarageCaseStockIssuePanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    issue: {
      id: "i1",
      voucherNo: "XK-20261220-0001",
      status: "POSTED",
      pendingReason: null,
      pendingItemCodes: [],
    },
  },
};
export default meta;

type Story = StoryObj<typeof GarageCaseStockIssuePanel>;

export const Posted: Story = {};

export const PendingStock: Story = {
  args: {
    issue: {
      id: "i1",
      voucherNo: "XK-20261220-0001",
      status: "DRAFT",
      pendingReason: "INSUFFICIENT_STOCK",
      pendingItemCodes: ["PT-001", "PT-002"],
    },
  },
};
