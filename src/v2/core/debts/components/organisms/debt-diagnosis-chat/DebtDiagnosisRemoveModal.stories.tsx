import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisRemoveModal } from "./DebtDiagnosisRemoveModal";

const meta: Meta<typeof DebtDiagnosisRemoveModal> = {
  title: "Core/Debts/DebtDiagnosisRemoveModal",
  component: DebtDiagnosisRemoveModal,
  args: { open: true, onCancel: () => {}, onConfirm: () => {} },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisRemoveModal>;

export const Default: Story = {};
