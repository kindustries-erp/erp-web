import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../cashflow-vouchers.locale";
import { CashflowQuestionChat } from "./CashflowQuestionChat";
import { answerLine } from "./cashflowQuestion.fixtures";

const client = new QueryClient();
const meta: Meta<typeof CashflowQuestionChat> = {
  title: "Core/CashflowVouchers/CashflowQuestionChat",
  component: CashflowQuestionChat,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    api: { ask: async () => ({ type: "LINE", line: answerLine() }) },
    onOpenDetail: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof CashflowQuestionChat>;

export const Closed: Story = {};
