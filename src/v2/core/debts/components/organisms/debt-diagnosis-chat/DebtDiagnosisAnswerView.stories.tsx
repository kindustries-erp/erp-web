import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisAnswerView } from "./DebtDiagnosisAnswerView";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const meta: Meta<typeof DebtDiagnosisAnswerView> = {
  title: "Core/Debts/DebtDiagnosisAnswerView",
  component: DebtDiagnosisAnswerView,
  args: {
    answer: diagnosisAnswer(),
    onAsk: () => {},
    onConfirm: () => {},
    onRemove: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisAnswerView>;

export const Default: Story = {};
export const NotFound: Story = { args: { answer: { type: "NOT_FOUND" } } };
