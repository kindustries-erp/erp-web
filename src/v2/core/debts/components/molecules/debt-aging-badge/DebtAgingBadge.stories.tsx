import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { DebtAgingBadge } from "./DebtAgingBadge";

const meta: Meta<typeof DebtAgingBadge> = {
  title: "Core/Debts/DebtAgingBadge",
  component: DebtAgingBadge,
  tags: ["autodocs"],
  args: { days: 45 },
};

export default meta;
type Story = StoryObj<typeof DebtAgingBadge>;

export const Default: Story = {};

export const Fresh: Story = { args: { days: 5 } };
export const Risk: Story = { args: { days: 75 } };
export const Critical: Story = { args: { days: 140 } };
export const Missing: Story = { args: { days: null } };
