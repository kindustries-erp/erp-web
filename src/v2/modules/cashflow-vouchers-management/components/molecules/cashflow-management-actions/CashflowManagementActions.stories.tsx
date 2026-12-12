import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { CashflowManagementActions } from "./CashflowManagementActions";

const meta: Meta<typeof CashflowManagementActions> = {
  title: "V2/Modules/CashflowManagement/Actions",
  component: CashflowManagementActions,
  args: {
    canCreate: true,
    onManual: () => {},
    onImport: () => {},
    onExport: () => {},
  },
};
export default meta;
type Story = StoryObj<typeof CashflowManagementActions>;

export const Default: Story = {};
export const ReadOnly: Story = { args: { canCreate: false } };
