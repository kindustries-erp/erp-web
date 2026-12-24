import type { Meta, StoryObj } from "@storybook/react";
import { RoleBranchScopeContext } from "./RoleBranchScopeContext";
import { RoleBranchScopeSelect } from "./RoleBranchScopeSelect";

const options = [
  { value: "id-pq", label: "PQ — Phổ Quang" },
  { value: "id-dt", label: "ĐT — Đào Trí" },
  { value: "id-lvl", label: "LVL — Lê Văn Lương" },
];

const meta: Meta<typeof RoleBranchScopeSelect> = {
  title: "V2/Modules/RbacRoles/RoleBranchScopeSelect",
  component: RoleBranchScopeSelect,
  args: { resource: "invoices", disabled: false },
};
export default meta;

type Story = StoryObj<typeof RoleBranchScopeSelect>;

const withScope =
  (scope: Record<string, string[]>): Story["decorators"] =>
  (StoryComponent) => (
    <RoleBranchScopeContext.Provider
      value={{ scope, options, onChange: () => undefined }}
    >
      <StoryComponent />
    </RoleBranchScopeContext.Provider>
  );

/** Để trống: quyền áp cho toàn công ty. */
export const WholeCompany: Story = { decorators: withScope({}) };
export const OneBranch: Story = {
  decorators: withScope({ invoices: ["id-dt"] }),
};
export const Disabled: Story = {
  args: { disabled: true },
  decorators: withScope({ invoices: ["id-dt", "id-pq"] }),
};
