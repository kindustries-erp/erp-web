import type { Meta, StoryObj } from "@storybook/react";
import { V2PaymentTotalFirst } from "./V2PaymentTotalFirst";

const meta: Meta<typeof V2PaymentTotalFirst> = {
  title: "Components/Molecules/V2PaymentTotalFirst",
  component: V2PaymentTotalFirst,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="flex w-52 flex-col items-end">
        <Story />
      </div>
    ),
  ],
  args: {
    total: 28500000,
    balance: 6800000,
    formatMoney: (value) => `${value.toLocaleString("vi-VN")} ₫`,
    settledLabel: "Đã thu đủ",
    openLabel: "Chưa hoàn thành",
  },
};
export default meta;

type Story = StoryObj<typeof V2PaymentTotalFirst>;

export const Remaining: Story = {};
export const Settled: Story = { args: { balance: 0 } };
export const NotClosed: Story = { args: { balance: null } };
export const Empty: Story = { args: { total: null, balance: null } };
