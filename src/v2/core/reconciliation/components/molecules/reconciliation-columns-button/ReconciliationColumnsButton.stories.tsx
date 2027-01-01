import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationColumnsButton } from "./ReconciliationColumnsButton";

const meta: Meta<typeof ReconciliationColumnsButton> = {
  title: "V2/Core/Reconciliation/ReconciliationColumnsButton",
  component: ReconciliationColumnsButton,
  args: {
    columns: [
      { key: "code", header: "Mã", width: 1, format: "text", required: true },
      { key: "plate", header: "Biển số", width: 1, format: "text" },
      { key: "newDate", header: "Ngày", width: 1, format: "date" },
    ],
    hiddenKeys: [],
    customized: false,
    onToggle: () => undefined,
    onReorder: () => undefined,
    onReset: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationColumnsButton>;

export const Default: Story = {};
export const HiddenFilled: Story = {
  args: { hiddenKeys: ["newDate"], filledKeys: ["newDate"], customized: true },
};
