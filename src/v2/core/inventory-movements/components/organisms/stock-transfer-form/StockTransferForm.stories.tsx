import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createInventoryMovementsKeys } from "../../../api/inventoryMovementsKeys";
import { emptyStockTransferForm } from "../../../domain/stockTransfer";
import { stockWarehouseApiFixture } from "../../../stockWarehouse.fixture";
import { StockTransferForm } from "./StockTransferForm";

const form = {
  ...emptyStockTransferForm("2026-12-25"),
  branchId: "b1",
  toBranchId: "b1",
  fromWarehouseId: "w-main",
  toWarehouseId: "w-shop",
};

const meta: Meta<typeof StockTransferForm> = {
  title: "V2/Core/InventoryMovements/StockTransferForm",
  component: StockTransferForm,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    form,
    viewing: false,
    t: (key: string, fallback?: string) => fallback ?? key,
    onChange: () => {},
    warehouseApi: stockWarehouseApiFixture,
    keys: createInventoryMovementsKeys(["story-stock"]),
  },
};
export default meta;

type Story = StoryObj<typeof StockTransferForm>;

export const CungChiNhanh: Story = {};
export const KhacChiNhanh: Story = {
  args: { form: { ...form, toBranchId: "b2", toWarehouseId: "w-other" } },
};
export const BaoLoi: Story = { args: { error: "sameWarehouse" } };
export const ChiXem: Story = { args: { viewing: true } };
