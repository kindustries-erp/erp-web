import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisCaseCard } from "./DebtDiagnosisCaseCard";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const base = diagnosisAnswer().cases[0];
const meta: Meta<typeof DebtDiagnosisCaseCard> = {
  title: "Core/Debts/DebtDiagnosisCaseCard",
  component: DebtDiagnosisCaseCard,
  args: { item: base, onConfirm: () => {}, onRemove: () => {} },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisCaseCard>;

export const MoneyFound: Story = {};
export const InvoiceMismatch: Story = {
  args: {
    item: {
      ...base,
      invoice: {
        ...base.invoice,
        status: "MISMATCH",
        actual: 5_000_000,
        difference: -3_648_700,
      },
      parties: [
        {
          ...base.parties[0],
          verdict: "NOT_CHECKED",
          receipts: [],
          candidates: [],
        },
      ],
    },
  },
};
