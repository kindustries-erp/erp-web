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
  args: { open: true, onClose: () => undefined },
};
export default meta;

export const Default: StoryObj<typeof ReconciliationGarageDrawer> = {};
