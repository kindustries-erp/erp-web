import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockWarehouseSelect } from "./StockWarehouseSelect";

const meta: Meta<typeof StockWarehouseSelect> = {
  title: "V2/Core/InventoryMovements/StockWarehouseSelect",
  component: StockWarehouseSelect,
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
    value: "",
    label: "Kho",
    onChange: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof StockWarehouseSelect>;

export const MoiChiNhanh: Story = {};
export const MotChiNhanh: Story = { args: { branchId: "b1", value: "w-shop" } };
export const ChiXem: Story = { args: { viewing: true, value: "w-main" } };
