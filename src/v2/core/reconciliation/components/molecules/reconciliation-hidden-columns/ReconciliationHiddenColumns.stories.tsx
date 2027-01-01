import type { Meta, StoryObj } from "@storybook/react";
import { ReconciliationHiddenColumns } from "./ReconciliationHiddenColumns";

const meta: Meta<typeof ReconciliationHiddenColumns> = {
  title: "V2/Core/Reconciliation/ReconciliationHiddenColumns",
  component: ReconciliationHiddenColumns,
  args: {
    columns: [
      { key: "plate", header: "Biển số", width: 1, format: "text" },
      { key: "newDate", header: "Ngày", width: 1, format: "date" },
    ],
    onShow: () => undefined,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationHiddenColumns>;

export const Default: Story = {};
export const Filled: Story = { args: { filledKeys: ["newDate"] } };
