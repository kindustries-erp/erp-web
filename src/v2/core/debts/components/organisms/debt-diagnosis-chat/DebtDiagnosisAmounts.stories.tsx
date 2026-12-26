import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisAmounts } from "./DebtDiagnosisAmounts";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const base = diagnosisAnswer().cases[0];
const party = base.parties[0];
const meta: Meta<typeof DebtDiagnosisAmounts> = {
  title: "Core/Debts/DebtDiagnosisAmounts",
  component: DebtDiagnosisAmounts,
  args: { result: party },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisAmounts>;

export const Default: Story = {};
export const Overpaid: Story = {
  args: { result: { ...party, paid: 9_000_000, outstanding: 0 } },
};
