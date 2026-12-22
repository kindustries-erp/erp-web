import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseOutstandingCell } from "./GarageCaseOutstandingCell";

const meta: Meta<typeof GarageCaseOutstandingCell> = {
  title: "Core/CasesGarage/GarageCaseOutstandingCell",
  component: GarageCaseOutstandingCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseOutstandingCell>;

export const CustomerOnly: Story = { args: { item: caseItem() } };
export const CustomerAndInsurer: Story = {
  args: {
    item: caseItem({
      outstandingAmount: 7_500_000,
      customerOutstandingAmount: 2_000_000,
      insurerOutstandingAmount: 5_500_000,
    }),
  },
};
