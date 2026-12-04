import type { Meta, StoryObj } from "@storybook/react";

import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import { DebtBreakdownList } from "./DebtBreakdownList";

const meta: Meta<typeof DebtBreakdownList> = {
  title: "Core/Debts/DebtBreakdownList",
  component: DebtBreakdownList,
  tags: ["autodocs"],
  args: {
    title: "Khách hàng, bảo hiểm (phải thu)",
    rows: [
      {
        ...debtAmountsFixture,
        groupBy: "party",
        groupKey: "CUSTOMER|KH1",
        groupLabel: "Khách mẫu A",
        partyType: "CUSTOMER",
      },
      {
        ...debtAmountsFixture,
        groupBy: "party",
        groupKey: "INSURER|BH1",
        groupLabel: "Bảo hiểm mẫu",
        partyType: "INSURER",
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof DebtBreakdownList>;

export const Default: Story = {};
export const Empty: Story = { args: { rows: [] } };
