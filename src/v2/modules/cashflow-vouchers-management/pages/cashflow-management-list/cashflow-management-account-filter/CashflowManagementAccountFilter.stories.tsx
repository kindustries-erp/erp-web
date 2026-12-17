import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { withCashflowCache } from "../../../drawers/cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { CashflowManagementAccountFilter } from "./CashflowManagementAccountFilter";

const meta: Meta<typeof CashflowManagementAccountFilter> = {
  title: "V2/Modules/CashflowManagement/AccountFilter",
  component: CashflowManagementAccountFilter,
  args: { sourceType: "BANK", value: null, onChange: () => {} },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowManagementAccountFilter>;

export const BankAccounts: Story = {};
export const CashBooks: Story = { args: { sourceType: "CASH" } };
