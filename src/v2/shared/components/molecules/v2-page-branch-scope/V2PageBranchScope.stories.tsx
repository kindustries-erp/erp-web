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
