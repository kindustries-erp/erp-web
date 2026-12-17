import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import { CashflowDrawerInvoices } from "./CashflowManagementDrawer.invoices";
import {
  cashflowDetailFixture,
  withCashflowCache,
} from "./cashflowManagementDrawer.fixtures";

const meta: Meta<typeof CashflowDrawerInvoices> = {
  title: "V2/Modules/CashflowManagement/DrawerInvoices",
  component: CashflowDrawerInvoices,
  args: {
    record: cashflowDetailFixture,
    canUpdate: true,
    canReadInvoices: true,
  },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowDrawerInvoices>;

export const CanUpdate: Story = {};
export const ReadOnly: Story = { args: { canUpdate: false } };
export const NoInvoicePermission: Story = {
  args: { canReadInvoices: false },
};
