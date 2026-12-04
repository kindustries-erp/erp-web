import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { DebtGroupBySelect } from "./DebtGroupBySelect";

const meta: Meta<typeof DebtGroupBySelect> = {
  title: "Core/Debts/DebtGroupBySelect",
  component: DebtGroupBySelect,
  tags: ["autodocs"],
  args: { value: "vehicle", onChange: () => {} },
};

export default meta;
type Story = StoryObj<typeof DebtGroupBySelect>;

export const Vehicle: Story = {};
export const Customer: Story = { args: { value: "customer" } };
export const Party: Story = { args: { value: "party" } };
