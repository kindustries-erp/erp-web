import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationGarageDrawer } from "./ReconciliationGarageDrawer";

const meta: Meta<typeof ReconciliationGarageDrawer> = {
  title: "V2/Modules/CasesGarage/ReconciliationGarageDrawer",
  component: ReconciliationGarageDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    target: {},
    onClose: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationGarageDrawer>;

/** Mọi phiếu dịch vụ trong kỳ. */
export const AllCases: Story = {};

/** Riêng một phiếu dịch vụ. */
export const SingleCase: Story = {
  args: { target: { caseId: "case-1", caseCode: "PDV-0001" } },
};
