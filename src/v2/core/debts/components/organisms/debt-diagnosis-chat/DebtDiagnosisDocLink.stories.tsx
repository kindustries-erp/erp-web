import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisDocLink } from "./DebtDiagnosisDocLink";

const meta: Meta<typeof DebtDiagnosisDocLink> = {
  title: "Core/Debts/DebtDiagnosisDocLink",
  component: DebtDiagnosisDocLink,
  args: { kind: "receipt", id: "r1", label: "PT-0001" },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisDocLink>;

export const Default: Story = {};
export const TextWithoutCopy: Story = {
  args: { kind: "bankLine", children: "Xem sao kê / View bank line" },
};
