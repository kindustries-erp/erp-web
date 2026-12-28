import type { Meta, StoryObj } from "@storybook/react";
import { withCashflowCache } from "../../../drawers/cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import { CashflowManagementPaymentQr } from "./CashflowManagementPaymentQr";

const meta: Meta<typeof CashflowManagementPaymentQr> = {
  title: "V2/Modules/CashflowManagement/PaymentQr",
  component: CashflowManagementPaymentQr,
  args: {
    direction: "OUT",
    amount: 5_000_000,
    description: "Thanh toan tien hang mau",
    bankAccountId: "a1",
    correspondent: {
      bank: "NGOAI THUONG VN (VCB)",
      accountNumber: "0000000001",
      accountName: "NHA CUNG CAP MAU",
    },
  },
  decorators: [withCashflowCache],
};
export default meta;
type Story = StoryObj<typeof CashflowManagementPaymentQr>;

export const MoneyOut: Story = {};
export const MissingAccount: Story = {
  args: {
    correspondent: { bank: "VCB", accountNumber: null, accountName: null },
  },
};
export const Creating: Story = { args: { onCorrespondentChange: () => {} } };
