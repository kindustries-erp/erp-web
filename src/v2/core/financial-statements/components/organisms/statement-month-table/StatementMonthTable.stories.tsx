import type { Meta, StoryObj } from "@storybook/react";
import "../../../financialStatements.locale";
import { sampleB02Rows } from "../../../test/financialStatements.fixtures";
import { StatementMonthTable } from "./StatementMonthTable";

const meta: Meta<typeof StatementMonthTable> = {
  title: "V2/Core/FinancialStatements/StatementMonthTable",
  component: StatementMonthTable,
};
export default meta;

type Story = StoryObj<typeof StatementMonthTable>;

/** B02: cột Cả năm. */
export const IncomeStatement: Story = { args: { rows: sampleB02Rows } };

/** B01: thêm cột Đầu năm, cột cuối là Cuối năm. */
export const BalanceSheet: Story = {
  args: {
    rows: sampleB02Rows.map((r) => ({ ...r, opening: r.total / 2 })),
    balanceSheet: true,
  },
};
