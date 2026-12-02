import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import "../../../garageCases.locale";
import { GarageCaseVoucherWarningBadge } from "./GarageCaseVoucherWarningBadge";

const meta: Meta<typeof GarageCaseVoucherWarningBadge> = {
  title: "Core/CasesGarage/GarageCaseVoucherWarningBadge",
  component: GarageCaseVoucherWarningBadge,
};

export default meta;

type Story = StoryObj<typeof GarageCaseVoucherWarningBadge>;

export const OneWarning: Story = {
  args: { codes: ["SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE"] },
};
export const ManyWarnings: Story = {
  args: {
    codes: [
      "SUSPECT_VOUCHER_DUPLICATE",
      "SUSPECT_VOUCHER_RECEIPT_OVER",
      "SUSPECT_VOUCHER_ON_CANCELLED_CASE",
    ],
  },
};
export const NoWarning: Story = { args: { codes: [] } };
