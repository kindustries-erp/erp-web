import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationFinanceDrawer } from "./ReconciliationFinanceDrawer";

const meta: Meta<typeof ReconciliationFinanceDrawer> = {
  title: "V2/Modules/CashflowManagement/ReconciliationFinanceDrawer",
  component: ReconciliationFinanceDrawer,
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

type Story = StoryObj<typeof ReconciliationFinanceDrawer>;

export const Default: Story = {};
