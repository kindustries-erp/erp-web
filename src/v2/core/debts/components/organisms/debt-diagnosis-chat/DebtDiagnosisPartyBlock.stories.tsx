import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisPartyBlock } from "./DebtDiagnosisPartyBlock";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const base = diagnosisAnswer().cases[0];
const party = base.parties[0];
const meta: Meta<typeof DebtDiagnosisPartyBlock> = {
  title: "Core/Debts/DebtDiagnosisPartyBlock",
  component: DebtDiagnosisPartyBlock,
  args: {
    result: party,
    invoiceStatus: "OK",
    onConfirm: () => {},
    onRemove: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisPartyBlock>;

export const Default: Story = {};
export const NoInvoice: Story = {
  args: {
    invoiceStatus: "NOT_REQUIRED",
    result: { ...party, verdict: "UNDERPAID", candidates: [] },
  },
};
