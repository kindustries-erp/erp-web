import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import { CashflowAnswerView } from "./CashflowAnswerView";
import { answerLine } from "./cashflowQuestion.fixtures";

const meta: Meta<typeof CashflowAnswerView> = {
  title: "Core/CashflowVouchers/CashflowAnswerView",
  component: CashflowAnswerView,
  args: { onAsk: () => {}, onOpenDetail: () => {} },
};
export default meta;
type Story = StoryObj<typeof CashflowAnswerView>;

export const NotFound: Story = { args: { answer: { type: "NOT_FOUND" } } };
export const Choices: Story = {
  args: {
    answer: {
      type: "CHOICES",
      total: 25,
      choices: [
        answerLine(),
        answerLine({ id: "l2", voucherCode: "BNK-MAU-0124", direction: "OUT" }),
      ],
    },
  },
};
