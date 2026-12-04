import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import { DebtPartyAmounts } from "./DebtPartyAmounts";

const meta: Meta<typeof DebtPartyAmounts> = {
  title: "Core/Debts/DebtPartyAmounts",
  component: DebtPartyAmounts,
  tags: ["autodocs"],
  args: { direction: "RECEIVABLE", amounts: debtAmountsFixture },
};

export default meta;
type Story = StoryObj<typeof DebtPartyAmounts>;

export const Default: Story = {};

export const PayableAllParties: Story = {
  args: { direction: "PAYABLE", skipZero: false },
};
