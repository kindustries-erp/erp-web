import type { Meta, StoryObj } from "@storybook/react";

import "../../../operating-expenses.locale";
import { OpexCostGroup } from "../../../domain/types/operatingExpense.types";
import { CostGroupBadge } from "./CostGroupBadge";

const meta: Meta<typeof CostGroupBadge> = {
  title: "Core/OperatingExpenses/CostGroupBadge",
  component: CostGroupBadge,
  tags: ["autodocs"],
  args: { group: OpexCostGroup.OPEX },
  argTypes: {
    group: { control: "select", options: Object.values(OpexCostGroup) },
  },
};

export default meta;
type Story = StoryObj<typeof CostGroupBadge>;

export const Opex: Story = {};
export const Cogs: Story = { args: { group: OpexCostGroup.COGS } };
export const Commission: Story = { args: { group: OpexCostGroup.COMMISSION } };
export const Financial: Story = { args: { group: OpexCostGroup.FINANCIAL } };
