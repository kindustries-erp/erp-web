import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { garageProcurementOrdersApi } from "../garageProcurementOrders.config";
import { GarageProcurementOrderDrawer } from "./GarageProcurementOrderDrawer";

/** Nạp sẵn chi nhánh mặc định để story không gọi API chi nhánh. */
const seeded = () => {
  const client = new QueryClient();
  client.setQueryData(["v2-branches", "garage-default"], {
    id: "pq",
    name: "Phổ Quang",
  });
  return client;
};

const meta: Meta<typeof GarageProcurementOrderDrawer> = {
  title: "Modules/GarageProcurementOrders/GarageProcurementOrderDrawer",
  component: GarageProcurementOrderDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    documentId: null,
    mode: "edit",
    canUpdate: true,
    queryKey: "garage-procurement-orders",
    api: garageProcurementOrdersApi,
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof GarageProcurementOrderDrawer>;

export const TaoMoi: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
