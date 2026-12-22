import type { Meta, StoryObj } from "@storybook/react";
import { CashflowDrawerDocumentsPanel } from "./CashflowManagementDrawer.documents";
import { withCashflowCache } from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowDrawerDocumentsPanel> = {
  title: "V2/Modules/CashflowManagement/Drawer/Documents",
  component: CashflowDrawerDocumentsPanel,
  args: { recordId: "v1" },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowDrawerDocumentsPanel>;

export const Graph: Story = {};
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
