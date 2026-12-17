import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../itemsGarage.locale";
import { garageItemsKeys } from "../api/queries/garageItemsKeys";
import type { GarageItem } from "../domain/garageItem";
import { GarageItemDrawer } from "./GarageItemDrawer";

const record: GarageItem = {
  id: "story-item-1",
  itemCode: "DV-0001",
  itemName: "Thay dầu động cơ",
  unit: "Lần",
  itemType: "DV",
  itemGroup: "Bảo dưỡng",
  unitPrice: 150000,
};

/** Nạp sẵn chi tiết vào cache để story không gọi API */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(garageItemsKeys.detail(record.id), record);
  return client;
};

const meta: Meta<typeof GarageItemDrawer> = {
  title: "Core/ItemsGarage/GarageItemDrawer",
  component: GarageItemDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    recordId: record.id,
    canUpdate: true,
    onClose: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof GarageItemDrawer>;

export const ViewMode: Story = { args: { mode: "view" } };

export const EditMode: Story = { args: { mode: "edit" } };

export const Create: Story = { args: { recordId: null, mode: "edit" } };
