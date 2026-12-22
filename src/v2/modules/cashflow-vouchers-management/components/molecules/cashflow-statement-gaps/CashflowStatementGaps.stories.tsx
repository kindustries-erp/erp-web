import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import type { CashflowStatementGap } from "../../../api/dtos/cashflowImport.dto";
import { CashflowStatementGaps } from "./CashflowStatementGaps";

const gap: CashflowStatementGap = {
  kind: "BETWEEN",
  fromDate: "2026-09-30",
  toDate: "2026-11-01",
  amount: 30_000_000,
};

const meta: Meta<typeof CashflowStatementGaps> = {
  title: "V2/Modules/CashflowManagement/StatementGaps",
  component: CashflowStatementGaps,
  args: { title: "Tài khoản đang thiếu sao kê", gaps: [gap] },
};
export default meta;
type Story = StoryObj<typeof CashflowStatementGaps>;

export const Default: Story = {};
export const Many: Story = {
  args: {
    gaps: [
      { ...gap, kind: "OPENING", fromDate: "2026-01-01", toDate: "2026-01-10" },
      {
        ...gap,
        kind: "WITHIN_DAY",
        fromDate: "2026-02-03",
        toDate: "2026-02-03",
        amount: null,
      },
      { ...gap, fromDate: "2026-03-01", toDate: "2026-03-09", amount: -500 },
      gap,
    ],
  },
};
