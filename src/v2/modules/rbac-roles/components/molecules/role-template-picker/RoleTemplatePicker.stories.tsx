import type { Meta, StoryObj } from "@storybook/react";
import "../../../rbacRoles.locale";
import { RoleTemplatePicker } from "./RoleTemplatePicker";

const meta: Meta<typeof RoleTemplatePicker> = {
  title: "V2/Modules/RbacRoles/RoleTemplatePicker",
  component: RoleTemplatePicker,
  args: {
    templateKey: null,
    branchIds: [],
    branchOptions: [
      { value: "id-pq", label: "PQ — Phổ Quang" },
      { value: "id-dt", label: "ĐT — Đào Trí" },
    ],
    onTemplateChange: () => undefined,
    onBranchChange: () => undefined,
  },
};
export default meta;

type Story = StoryObj<typeof RoleTemplatePicker>;

export const Empty: Story = {};
export const AccountantOfOneBranch: Story = {
  args: { templateKey: "accountant", branchIds: ["id-dt"] },
};
export const BranchRequired: Story = {
  args: {
    templateKey: "hrBranchStaff",
    branchRequired: true,
    branchError: true,
  },
};
export const Disabled: Story = {
  args: { templateKey: "accountant", disabled: true },
};
