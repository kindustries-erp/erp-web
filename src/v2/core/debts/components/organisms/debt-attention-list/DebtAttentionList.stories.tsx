import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtAttentionList } from "./DebtAttentionList";

const meta: Meta<typeof DebtAttentionList> = {
  title: "Core/Debts/DebtAttentionList",
  component: DebtAttentionList,
  tags: ["autodocs"],
  args: {
    summary: debtSummaryFixture,
    overdueReceivable: 4_000_000,
    onOpenHorizon: () => undefined,
    onOpenExcess: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof DebtAttentionList>;

export const Default: Story = {};
export const Loading: Story = { args: { loading: true } };
