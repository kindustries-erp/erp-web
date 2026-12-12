import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { CashflowImportResult } from "./CashflowImportResult";

const meta: Meta<typeof CashflowImportResult> = {
  title: "V2/Modules/CashflowManagement/ImportResult",
  component: CashflowImportResult,
  args: {
    result: {
      success: true,
      count: 42,
      updatedCount: 3,
      skippedCount: 5,
      importBatchId: "batch-1",
    },
    rolling: false,
    onRollback: () => {},
    onClose: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof CashflowImportResult>;

export const Default: Story = {};
export const Rolling: Story = { args: { rolling: true } };
export const NoBatch: Story = {
  args: {
    result: {
      success: true,
      count: 0,
      updatedCount: 0,
      skippedCount: 10,
      importBatchId: null,
    },
  },
};
