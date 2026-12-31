import type { Meta, StoryObj } from "@storybook/react";
import { V2Button } from "@/v2/shared/components";
import { ReconciliationTwoWays } from "./ReconciliationTwoWays";

const meta: Meta<typeof ReconciliationTwoWays> = {
  title: "V2/Core/Reconciliation/ReconciliationTwoWays",
  component: ReconciliationTwoWays,
  args: {
    range: null,
    missingRange: false,
    onOpenWeb: () => undefined,
    exportButton: <V2Button variant="outline">Tải file Excel</V2Button>,
    upload: null,
  },
};
export default meta;
type Story = StoryObj<typeof ReconciliationTwoWays>;

export const Default: Story = {};
/** Chưa chọn đủ khoảng ngày. */
export const MissingRange: Story = { args: { missingRange: true } };
