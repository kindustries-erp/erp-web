import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../opexGarage.locale";
import { OpexAutoCostButton } from "./OpexAutoCostButton";

const meta: Meta<typeof OpexAutoCostButton> = {
  title: "V2/Modules/OperatingExpensesGarage/OpexAutoCostButton",
  component: OpexAutoCostButton,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof OpexAutoCostButton>;

export const Depreciation: Story = { args: { kind: "depreciation" } };
export const Payroll: Story = { args: { kind: "payroll" } };
