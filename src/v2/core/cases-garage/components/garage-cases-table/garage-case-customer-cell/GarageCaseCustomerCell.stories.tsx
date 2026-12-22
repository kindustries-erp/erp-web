import type { Meta, StoryObj } from "@storybook/react";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCustomerCell } from "./GarageCaseCustomerCell";

const meta: Meta<typeof GarageCaseCustomerCell> = {
  title: "Core/CasesGarage/GarageCaseCustomerCell",
  component: GarageCaseCustomerCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseCustomerCell>;

export const Default: Story = { args: { item: caseItem() } };
export const Empty: Story = {
  args: { item: caseItem({ customerName: null }) },
};
