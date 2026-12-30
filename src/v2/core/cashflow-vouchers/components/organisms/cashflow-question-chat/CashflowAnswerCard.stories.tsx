import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import { CashflowAnswerCard } from "./CashflowAnswerCard";
import { answerLine } from "./cashflowQuestion.fixtures";

const meta: Meta<typeof CashflowAnswerCard> = {
  title: "Core/CashflowVouchers/CashflowAnswerCard",
  component: CashflowAnswerCard,
  args: { line: answerLine(), onOpenDetail: () => {} },
};
export default meta;
type Story = StoryObj<typeof CashflowAnswerCard>;

export const NettedPartial: Story = {};
export const NotLinked: Story = {
  args: {
    line: answerLine({
      verdict: "NOT_LINKED",
      nettedAmount: 0,
      unnettedAmount: 12_500_000,
      invoices: [],
    }),
  },
};
