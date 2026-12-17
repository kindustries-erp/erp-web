import type { Meta, StoryObj } from "@storybook/react";

import "../../../operating-expenses.locale";
import { OpexAmountFields } from "./OpexAmountFields";

const meta: Meta<typeof OpexAmountFields> = {
  title: "Core/OperatingExpenses/OpexAmountFields",
  component: OpexAmountFields,
  tags: ["autodocs"],
  args: {
    value: { amount: "1500000", ojAmount: "500000" },
    onChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof OpexAmountFields>;

export const Default: Story = {};
