import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageReconHistoryDrawer } from "./GarageReconHistoryDrawer";

const meta: Meta<typeof GarageReconHistoryDrawer> = {
  title: "V2/Modules/CasesGarage/GarageReconHistoryDrawer",
  component: GarageReconHistoryDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    canRevert: true,
    onClose: () => undefined,
    onReverted: () => undefined,
  },
};
export default meta;

export const Default: StoryObj<typeof GarageReconHistoryDrawer> = {};
