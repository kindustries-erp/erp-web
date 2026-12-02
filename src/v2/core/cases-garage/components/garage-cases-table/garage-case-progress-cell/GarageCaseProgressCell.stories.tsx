import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseProgressCell } from "./GarageCaseProgressCell";

const meta: Meta<typeof GarageCaseProgressCell> = {
  title: "Core/CasesGarage/GarageCaseProgressCell",
  component: GarageCaseProgressCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseProgressCell>;

export const Partial: Story = {
  args: {
    kind: "receivable",
    total: 1_000_000,
    paid: 400_000,
    balance: 600_000,
  },
};
export const Paid: Story = {
  args: { kind: "payable", total: 500_000, paid: 500_000, balance: 0 },
};
export const Unfinished: Story = {
  args: { kind: "receivable", total: 1_000_000, paid: 200_000, balance: null },
};
