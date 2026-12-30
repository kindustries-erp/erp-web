import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtMonthsFixture } from "../../../test/debts.fixtures";
import { DebtMonthTable } from "./DebtMonthTable";

const meta: Meta<typeof DebtMonthTable> = {
  title: "Core/Debts/DebtMonthTable",
  component: DebtMonthTable,
  tags: ["autodocs"],
  args: { months: debtMonthsFixture, onSelect: () => undefined },
};

export default meta;
type Story = StoryObj<typeof DebtMonthTable>;

export const Default: Story = {};
export const Loading: Story = { args: { months: undefined, loading: true } };
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
