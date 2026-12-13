import type { Meta, StoryObj } from "@storybook/react";
import "../../cashflowManagement.locale";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import { useCashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff.hook";
import {
  cashflowDetailFixture,
  withCashflowCache,
} from "./cashflowManagementDrawer.fixtures";

const Netoff = ({
  canUpdate,
  partnerId,
}: {
  canUpdate: boolean;
  partnerId: string | null;
}) => {
  const netoff = useCashflowDrawerNetoff({
    record: { ...cashflowDetailFixture, partnerId },
    canUpdate,
    canReadInvoices: true,
    active: true,
  });
  return (
    <CashflowDrawerNetoff
      netoff={netoff}
      canUpdate={canUpdate}
      partnerId={partnerId}
    />
  );
};

const meta: Meta<typeof Netoff> = {
  title: "V2/Modules/CashflowManagement/DrawerNetoff",
  component: Netoff,
  args: { canUpdate: true, partnerId: "p1" },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof Netoff>;

export const CanUpdate: Story = {};
export const NoPartner: Story = { args: { partnerId: null } };
export const ReadOnly: Story = { args: { canUpdate: false } };
