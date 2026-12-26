import type { Meta, StoryObj } from "@storybook/react";
import "../../../debts.locale";
import { DebtDiagnosisStatus } from "./DebtDiagnosisStatus";

const meta: Meta<typeof DebtDiagnosisStatus> = {
  title: "Core/Debts/DebtDiagnosisStatus",
  component: DebtDiagnosisStatus,
  args: { tone: "ok", label: "Hóa đơn / Invoice", children: "Khớp / Matched" },
};
export default meta;
type Story = StoryObj<typeof DebtDiagnosisStatus>;

export const Default: Story = {};
export const Warn: Story = { args: { tone: "warn" } };
export const Bad: Story = { args: { tone: "bad" } };
export const Info: Story = { args: { tone: "info" } };
