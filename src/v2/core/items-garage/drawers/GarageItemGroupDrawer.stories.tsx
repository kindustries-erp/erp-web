import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { chartAccountsKeys } from "@/v2/core/chart-of-accounts";
import "../itemsGarage.locale";
import type { GarageItemGroup } from "../domain/garageItemGroup";
import { GarageItemGroupDrawer } from "./GarageItemGroupDrawer";

const group: GarageItemGroup = {
  id: "story-group-1",
  groupCode: "PT",
  groupName: "Phụ tùng",
  isActive: true,
  inventoryAccountId: "a1561",
  revenueAccountId: "a5111",
  cogsAccountId: "a632",
};

const account = (id: string, accountCode: string, accountName: string) => ({
  id,
  accountCode,
  accountName,
  isActive: true,
  baseAccountId: null,
});

/** Nạp sẵn danh mục tài khoản vào cache để story không gọi API */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(chartAccountsKeys.options(), [
    account("a1561", "1561", "Giá mua hàng hóa"),
    account("a5111", "5111", "Doanh thu bán hàng hóa"),
    account("a632", "632", "Giá vốn hàng bán"),
  ]);
  return client;
};

const meta: Meta<typeof GarageItemGroupDrawer> = {
  title: "Core/ItemsGarage/GarageItemGroupDrawer",
  component: GarageItemGroupDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { open: true, group, canUpdate: true, onClose: () => undefined },
};

export default meta;
type Story = StoryObj<typeof GarageItemGroupDrawer>;

export const Edit: Story = {};

export const ViewOnly: Story = { args: { canUpdate: false } };

export const Create: Story = { args: { group: null } };
