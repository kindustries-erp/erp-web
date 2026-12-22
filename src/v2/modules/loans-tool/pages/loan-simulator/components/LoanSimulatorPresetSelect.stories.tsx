import type { Meta, StoryObj } from "@storybook/react";
import { LoanSimulatorPresetSelect } from "./LoanSimulatorPresetSelect";

const meta: Meta<typeof LoanSimulatorPresetSelect> = {
  title: "Modules/Loans/LoanSimulatorPresetSelect",
  component: LoanSimulatorPresetSelect,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LoanSimulatorPresetSelect>;

export const Default: Story = {
  args: {
    loanId: "loan-1",
    onUpdate: () => {},
  },
};
