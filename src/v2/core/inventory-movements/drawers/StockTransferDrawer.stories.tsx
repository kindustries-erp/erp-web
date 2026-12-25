import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createInventoryMovementsKeys } from "../api/inventoryMovementsKeys";
import { stockWarehouseApiFixture } from "../stockWarehouse.fixture";
import { StockTransferDrawer } from "./StockTransferDrawer";
import type { StockTransferDrawerProps } from "./StockTransferDrawer.hook";

const config = {
  api: {},
  keys: createInventoryMovementsKeys(["story-transfer"]),
  transfer: { typeCode: "TRANSFER", api: {}, permissionCollection: "x" },
  warehouses: { api: stockWarehouseApiFixture },
} as unknown as StockTransferDrawerProps["config"];

const meta: Meta<typeof StockTransferDrawer> = {
  title: "V2/Core/InventoryMovements/StockTransferDrawer",
  component: StockTransferDrawer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { config, id: null, onClose: () => {} },
};
export default meta;

export const TaoMoi: StoryObj<typeof StockTransferDrawer> = {};
