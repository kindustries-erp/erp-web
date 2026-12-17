import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CashflowReconciliationDrawer } from "./CashflowReconciliationDrawer";

const meta: Meta<typeof CashflowReconciliationDrawer> = {
  title: "V2/Modules/CashflowManagement/CashflowReconciliationDrawer",
  component: CashflowReconciliationDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    sourceType: "BANK",
    defaultAccountId: null,
    canUpdate: true,
    onClose: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof CashflowReconciliationDrawer>;

export const Default: Story = {};
