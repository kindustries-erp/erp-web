import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtExcessGrid } from "./DebtExcessGrid";

const meta: Meta<typeof DebtExcessGrid> = {
  title: "Core/Debts/DebtExcessGrid",
  component: DebtExcessGrid,
  tags: ["autodocs"],
  args: { summary: debtSummaryFixture, onSelect: () => undefined },
};

export default meta;
type Story = StoryObj<typeof DebtExcessGrid>;

export const Default: Story = {};
export const Loading: Story = { args: { summary: undefined, loading: true } };
