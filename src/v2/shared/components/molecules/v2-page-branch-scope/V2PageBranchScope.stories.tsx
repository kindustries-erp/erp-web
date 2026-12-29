import type { Meta, StoryObj } from "@storybook/react";
import { V2PageBranchScopeBanner } from "./V2PageBranchScopeBanner";

const meta: Meta<typeof V2PageBranchScopeBanner> = {
  title: "V2/Shared/Molecules/V2PageBranchScopeBanner",
  component: V2PageBranchScopeBanner,
  args: { label: "ĐT · Đào Trí" },
};
export default meta;

type Story = StoryObj<typeof V2PageBranchScopeBanner>;

export const WithClear: Story = { args: { onClear: () => undefined } };
export const LockedByPermission: Story = {};
/** Quyền cấp nhiều chi nhánh: đổi chi nhánh tại chỗ, không có nút về toàn công ty. */
export const MultiBranch: Story = {
  args: {
    activeId: "id-dt",
    onSelect: () => undefined,
    options: [
      { id: "id-dt", label: "ĐT · Đào Trí" },
      { id: "id-lvl", label: "LVL · Lê Văn Lương" },
    ],
  },
};
