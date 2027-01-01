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
/** Đối chiếu theo kỳ, không chọn tài khoản (vd. phiếu dịch vụ). */
export const PeriodOnly: Story = { args: { accounts: undefined } };
/** Khoảng ngày không trọn tháng: mở sẵn ở Tùy chỉnh. */
export const CustomRange: Story = {
  args: { defaultFrom: "2026-01-05", defaultTo: "2026-01-20" },
};
/** Phạm vi cố định (một phiếu dịch vụ): chỉ còn nút tải. */
export const FixedScope: Story = {
  args: { accounts: undefined, hideRange: true },
};
