import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtKpiGrid } from "./DebtKpiGrid";

const meta: Meta<typeof DebtKpiGrid> = {
  title: "Core/Debts/DebtKpiGrid",
  component: DebtKpiGrid,
  tags: ["autodocs"],
  args: { summary: debtSummaryFixture },
};

export default meta;
type Story = StoryObj<typeof DebtKpiGrid>;

export const Default: Story = {};

export const Loading: Story = { args: { summary: undefined, loading: true } };
