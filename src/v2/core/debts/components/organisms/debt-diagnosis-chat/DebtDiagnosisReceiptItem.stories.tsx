import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisReceiptItem } from "./DebtDiagnosisReceiptItem";
import { diagnosisAnswer, diagnosisLine } from "./debtDiagnosis.fixtures";

const base = diagnosisAnswer().cases[0];
const party = base.parties[0];
const meta: Meta<typeof DebtDiagnosisReceiptItem> = {
  title: "Core/Debts/DebtDiagnosisReceiptItem",
  component: DebtDiagnosisReceiptItem,
  args: { receipt: party.receipts[0] },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisReceiptItem>;

export const Default: Story = {};
export const Linked: Story = {
  args: {
    receipt: {
      ...party.receipts[0],
      evidence: "LINKED",
      bankLine: diagnosisLine(),
    },
  },
};
