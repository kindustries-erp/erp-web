import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseVatCell } from "./GarageCaseVatCell";

const meta: Meta<typeof GarageCaseVatCell> = {
  title: "Core/CasesGarage/GarageCaseVatCell",
  component: GarageCaseVatCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseVatCell>;

export const Default: Story = {
  args: { item: caseItem() },
};
export const ZeroVat: Story = {
  args: { item: caseItem({ vatAmount: 0 }) },
};
