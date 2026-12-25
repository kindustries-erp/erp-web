import type { Meta, StoryObj } from "@storybook/react";
import { stockWarehouseFixtures } from "../../../stockWarehouse.fixture";
import { StockWarehouseFormModal } from "./StockWarehouseFormModal";

const meta: Meta<typeof StockWarehouseFormModal> = {
  title: "V2/Core/InventoryMovements/StockWarehouseFormModal",
  component: StockWarehouseFormModal,
  args: {
    open: true,
    row: null,
    onClose: () => {},
    onSubmit: () => {},
    renderBranch: () => <span>Phú Quốc</span>,
  },
};
export default meta;

type Story = StoryObj<typeof StockWarehouseFormModal>;

export const ThemKho: Story = {};
export const SuaKho: Story = { args: { row: stockWarehouseFixtures[0] } };
