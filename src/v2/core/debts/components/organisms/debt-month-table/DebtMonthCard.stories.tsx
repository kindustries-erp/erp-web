import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtMonthsFixture } from "../../../test/debts.fixtures";
import { DebtMonthCard } from "./DebtMonthCard";

const [withUnclassified, plain] = debtMonthsFixture;

const meta: Meta<typeof DebtMonthCard> = {
  title: "Core/Debts/DebtMonthCard",
  component: DebtMonthCard,
  tags: ["autodocs"],
  args: { title: "12/2026", ...plain },
};

export default meta;
type Story = StoryObj<typeof DebtMonthCard>;

export const Default: Story = {};
export const WithUnclassified: Story = {
  args: { title: "11/2026", ...withUnclassified },
};
