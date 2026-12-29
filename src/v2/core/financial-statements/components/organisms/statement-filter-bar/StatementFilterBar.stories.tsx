import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../financialStatements.locale";
import {
  StatementFilterBar,
  type StatementFilterBarProps,
  type StatementFilterValue,
} from "./StatementFilterBar";

function FilterStory(
  props: Omit<StatementFilterBarProps, "value" | "onChange">,
) {
  const [value, setValue] = React.useState<StatementFilterValue>({
    year: 2026,
    month: 0,
    book: "FINANCIAL",
    includePending: false,
  });
  return (
    <StatementFilterBar
      {...props}
      value={value}
      onChange={setValue}
      currentYear={2026}
    />
  );
}

const meta: Meta<typeof FilterStory> = {
  title: "V2/Core/FinancialStatements/StatementFilterBar",
  component: FilterStory,
};
export default meta;

type Story = StoryObj<typeof FilterStory>;

/** Cân đối phát sinh: có ô Kỳ (cả năm / từng tháng). */
export const TrialBalance: Story = { args: { showMonth: true } };

/** B01/B02: có ô Chế độ, mặc định theo hồ sơ công ty (TT133). */
export const Statement: Story = {
  args: { showRegime: true, appliedRegime: "TT133" },
};

/** B03: chỉ có Năm và Chế độ. */
export const CashflowStatement: Story = {
  args: { showRegime: true, showLedger: false, appliedRegime: "TT133" },
};
