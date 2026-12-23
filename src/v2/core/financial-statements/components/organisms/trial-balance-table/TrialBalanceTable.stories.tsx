import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../financialStatements.locale";
import { sampleTrialBalance } from "../../../test/financialStatements.fixtures";
import { TrialBalanceTable } from "./TrialBalanceTable";

const meta: Meta<typeof TrialBalanceTable> = {
  title: "V2/Core/FinancialStatements/TrialBalanceTable",
  component: TrialBalanceTable,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof TrialBalanceTable>;

/** TK `1111` đã tách: bấm mũi tên để mở TK con theo chi nhánh. */
export const Default: Story = { args: { data: sampleTrialBalance } };

export const Empty: Story = {
  args: { data: { ...sampleTrialBalance, lines: [] } },
};
