import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseInvoiceStockPickModal } from "./GarageCaseInvoiceStockPickModal";

const meta: Meta<typeof GarageCaseInvoiceStockPickModal> = {
  title: "V2/Core/CasesGarage/GarageCaseInvoiceStockPickModal",
  component: GarageCaseInvoiceStockPickModal,
  args: {
    open: true,
    onPick: () => undefined,
    onCancel: () => undefined,
    items: [
      {
        itemCode: "HD-1A2B3C4D",
        itemName: "Lọc gió động cơ",
        unit: "Cái",
        qtyOnHand: 5,
        avgCost: 120000,
      },
      {
        itemCode: "HD-5E6F7A8B",
        itemName: "Má phanh trước",
        unit: "Bộ",
        qtyOnHand: 2,
        avgCost: 300000,
      },
    ],
  },
};
export default meta;

type Story = StoryObj<typeof GarageCaseInvoiceStockPickModal>;

export const Default: Story = {};
export const Empty: Story = { args: { items: [] } };
export const Loading: Story = { args: { items: [], loading: true } };
