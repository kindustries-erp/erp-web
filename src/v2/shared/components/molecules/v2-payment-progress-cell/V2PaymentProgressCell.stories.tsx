import type { Meta, StoryObj } from "@storybook/react";
import { V2PaymentAllocationList } from "./V2PaymentAllocationList";
import { V2PaymentProgressCell } from "./V2PaymentProgressCell";

const meta: Meta<typeof V2PaymentProgressCell> = {
  title: "Components/Molecules/V2PaymentProgressCell",
  component: V2PaymentProgressCell,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div style={{ width: 200 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2PaymentProgressCell>;

export const Partial: Story = {
  args: { total: 3992000, paid: 2000000, balance: 1992000 },
};

export const Settled: Story = {
  args: { total: 18002550, paid: 18002550, balance: 0 },
};

export const NotClosed: Story = {
  args: { total: 21994550, paid: 0, balance: null },
};

export const WithDetails: Story = {
  args: {
    total: 3992000,
    paid: 2000000,
    balance: 1992000,
    details: (
      <V2PaymentAllocationList
        items={[
          {
            id: "a1",
            code: "PT-GARA-261215-002",
            date: "2026-12-15",
            amount: 2000000,
            meta: "Sáng · Chuyển khoản",
            onOpen: () => undefined,
          },
        ]}
      />
    ),
  },
};

export const TotalFirst: Story = {
  args: { total: 3992000, paid: 2000000, balance: 1992000, totalFirst: true },
};

export const TotalFirstSettled: Story = {
  args: { total: 3992000, paid: 3992000, balance: 0, totalFirst: true },
};

export const TotalFirstNotClosed: Story = {
  args: { total: 3992000, paid: 0, balance: null, totalFirst: true },
};
