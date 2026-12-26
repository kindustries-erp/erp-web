import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { procurementOrdersErpApi } from "../api/procurementOrdersErpApi";
import "../procurementOrdersErp.locale";
import { ErpOrderDrawer } from "./ErpOrderDrawer";

const meta: Meta<typeof ErpOrderDrawer> = {
  title: "V2/Modules/ProcurementOrdersErp/ErpOrderDrawer",
  component: ErpOrderDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof ErpOrderDrawer>;

export const Default: Story = {
  args: {
    open: true,
    documentId: null,
    mode: "edit",
    canUpdate: true,
    queryKey: "story-orders",
    api: procurementOrdersErpApi,
    onClose: () => undefined,
  },
};
