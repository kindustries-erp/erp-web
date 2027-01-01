import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../financialStatements.locale";
import type { StatementFilterValue } from "../statement-filter-bar";
import {
  StatementToolbar,
  type StatementToolbarProps,
} from "./StatementToolbar";

function ToolbarStory(props: Partial<StatementToolbarProps>) {
  const [value, setValue] = React.useState<StatementFilterValue>({
    year: 2026,
    month: 0,
    book: "FINANCIAL",
    includePending: false,
  });
  return <StatementToolbar {...props} value={value} onChange={setValue} />;
}

const meta: Meta<typeof ToolbarStory> = {
  title: "V2/Core/FinancialStatements/StatementToolbar",
  component: ToolbarStory,
  tags: ["autodocs"],
};
export default meta;

type Story = StoryObj<typeof ToolbarStory>;

/** B02: mã mẫu, ghi chú, ô Chế độ. */
export const IncomeStatement: Story = {
  args: {
    formCode: "B02-DNN",
    notes: ["Số liệu lấy từ bút toán V2 đã ghi sổ."],
    showRegime: true,
    appliedRegime: "TT133",
  },
};
/** Cân đối phát sinh: ô Kỳ và nhãn "Cân". */
export const TrialBalance: Story = {
  args: { balanced: true, showMonth: true },
};
/** B03: không có ô Sổ và công tắc chờ duyệt. */
export const Cashflow: Story = {
  args: { formCode: "B03-DNN", showRegime: true, showLedger: false },
};
