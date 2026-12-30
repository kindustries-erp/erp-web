import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisNoDebt } from "./DebtDiagnosisNoDebt";

const item = (n: number) => ({
  caseId: `c${n}`,
  caseCode: `PDV-000${n}`,
  licensePlate: "30A12345",
  statusName: "Báo giá",
});
const meta: Meta<typeof DebtDiagnosisNoDebt> = {
  title: "Core/Debts/DebtDiagnosisNoDebt",
  component: DebtDiagnosisNoDebt,
  args: { answer: { type: "NO_DEBT", total: 1, cases: [item(1)] } },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisNoDebt>;

export const Default: Story = {};
export const Many: Story = {
  args: { answer: { type: "NO_DEBT", total: 2, cases: [item(1), item(2)] } },
};
