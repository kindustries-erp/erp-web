import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisBankLineItem } from "./DebtDiagnosisBankLineItem";
import { diagnosisLine } from "./debtDiagnosis.fixtures";

const meta: Meta<typeof DebtDiagnosisBankLineItem> = {
  title: "Core/Debts/DebtDiagnosisBankLineItem",
  component: DebtDiagnosisBankLineItem,
  args: { line: diagnosisLine(), onConfirm: () => {}, onRemove: () => {} },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisBankLineItem>;

export const Default: Story = {};
export const Confirmed: Story = {
  args: {
    line: diagnosisLine({
      confirmation: {
        id: "f1",
        party: "CUSTOMER",
        byName: "Kế toán A",
        at: "2026-12-01T00:00:00.000Z",
      },
    }),
  },
};
export const CanCreateReceipt: Story = { args: { onCreateReceipt: () => {} } };
