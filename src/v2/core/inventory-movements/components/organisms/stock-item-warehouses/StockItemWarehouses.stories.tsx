import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockItemWarehouses } from "./StockItemWarehouses";

const meta: Meta<typeof StockItemWarehouses> = {
  title: "V2/Core/InventoryMovements/StockItemWarehouses",
  component: StockItemWarehouses,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    api: stockWarehouseApiFixture,
    keys: createInventoryMovementsKeys(["story-stock"]),
    itemCode: "PT-001",
  },
};
export default meta;

export const CoHang: StoryObj<typeof StockItemWarehouses> = {};
export const HetHang: StoryObj<typeof StockItemWarehouses> = {
  args: { api: { ...stockWarehouseApiFixture, ofItem: async () => [] } },
};
