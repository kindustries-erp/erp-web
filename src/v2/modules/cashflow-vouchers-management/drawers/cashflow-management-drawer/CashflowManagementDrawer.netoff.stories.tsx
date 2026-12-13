import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import { withCashflowCache } from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowDrawerNetoff> = {
  title: "V2/Modules/CashflowManagement/DrawerNetoff",
  component: CashflowDrawerNetoff,
  args: { recordId: "v1", canUpdate: true },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowDrawerNetoff>;

export const CanUpdate: Story = {};
export const ReadOnly: Story = { args: { canUpdate: false } };
