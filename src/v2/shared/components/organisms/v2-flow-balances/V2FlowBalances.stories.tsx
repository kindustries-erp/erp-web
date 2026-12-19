import type { Meta, StoryObj } from "@storybook/react";
import { V2FlowBalances } from "./V2FlowBalances";

const meta: Meta<typeof V2FlowBalances> = {
  title: "Components/Organisms/V2FlowBalances",
  component: V2FlowBalances,
  tags: ["autodocs"],
};
export default meta;
type Story = StoryObj<typeof V2FlowBalances>;

export const Amount: Story = {
  args: {
    typeLabels: { CASHFLOW: "Dòng tiền", INVOICE: "Hóa đơn" },
    balances: [
      {
        ref: { type: "CASHFLOW", id: "c1", code: "SK-0001" },
        total: 5_000_000,
        used: 1_000_000,
        adding: 2_500_000,
        remaining: 1_500_000,
      },
      {
        ref: { type: "INVOICE", id: "i1", code: "HD-00012" },
        total: 2_000_000,
        used: 0,
        adding: 2_500_000,
        remaining: -500_000,
      },
    ],
  },
};

export const Quantity: Story = {
  args: {
    unit: "quantity",
    labels: { document: "Mặt hàng", total: "Đặt", used: "Đã nhận" },
    balances: [
      {
        ref: {
          type: "PROCUREMENT_ORDER_LINE_GARAGE",
          id: "l1",
          code: "LOC-01",
        },
        total: 10,
        used: 4,
        adding: 2.5,
        remaining: 3.5,
      },
    ],
  },
};
