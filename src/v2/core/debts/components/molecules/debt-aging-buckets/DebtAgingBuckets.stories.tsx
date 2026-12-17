import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import { DebtAgingBuckets } from "./DebtAgingBuckets";

const meta: Meta<typeof DebtAgingBuckets> = {
  title: "Core/Debts/DebtAgingBuckets",
  component: DebtAgingBuckets,
  tags: ["autodocs"],
  args: { amounts: debtAmountsFixture },
};

export default meta;
type Story = StoryObj<typeof DebtAgingBuckets>;

export const Default: Story = {};
