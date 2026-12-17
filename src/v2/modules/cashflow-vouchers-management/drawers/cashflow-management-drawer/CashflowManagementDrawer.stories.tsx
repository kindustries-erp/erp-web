import type { Meta, StoryObj } from "@storybook/react";
import { CashflowManagementDrawer } from "./CashflowManagementDrawer";
import { withCashflowCache } from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowManagementDrawer> = {
  title: "V2/Modules/CashflowManagement/Drawer",
  component: CashflowManagementDrawer,
  args: { recordId: "v1", onClose: () => {} },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowManagementDrawer>;

export const View: Story = {};
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
