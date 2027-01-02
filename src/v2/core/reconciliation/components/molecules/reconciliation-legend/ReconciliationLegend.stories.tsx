import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationLegend } from "./ReconciliationLegend";

const meta: Meta<typeof ReconciliationLegend> = {
  title: "Core/Reconciliation/ReconciliationLegend",
  component: ReconciliationLegend,
  args: {
    fillable: true,
    hasLocks: true,
    fillSheets: [
      { key: "statement", label: "Theo sao kê" },
      { key: "invoice", label: "Theo hóa đơn" },
    ],
    onSelectSheet: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationLegend>;

export const FillSheet: Story = {};
export const LookupSheet: Story = { args: { fillable: false } };
