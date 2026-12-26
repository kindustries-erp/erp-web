import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../debts.locale";
import { DebtDiagnosisChat } from "./DebtDiagnosisChat";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const client = new QueryClient();
const meta: Meta<typeof DebtDiagnosisChat> = {
  title: "Core/Debts/DebtDiagnosisChat",
  component: DebtDiagnosisChat,
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    api: {
      ask: async () => diagnosisAnswer(),
      confirm: async () => {},
      removeConfirmation: async () => {},
    },
  },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisChat>;

export const Closed: Story = {};
export const Asked: Story = { args: { request: { question: "30A12345" } } };
