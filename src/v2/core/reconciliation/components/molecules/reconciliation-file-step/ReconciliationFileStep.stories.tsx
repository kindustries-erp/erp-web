import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationFileStep } from "./ReconciliationFileStep";

const meta: Meta<typeof ReconciliationFileStep> = {
  title: "V2/Core/Reconciliation/ReconciliationFileStep",
  component: ReconciliationFileStep,
  args: {
    accounts: [{ value: "a1", label: "VCB 0123456789" }],
    defaultFrom: "2026-01-01",
    defaultTo: "2026-01-31",
    canUpload: true,
    exporting: false,
    uploading: false,
    onExport: () => undefined,
    onUpload: () => undefined,
    onReject: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof ReconciliationFileStep>;

export const Default: Story = {};
export const ReadOnly: Story = { args: { canUpload: false } };
