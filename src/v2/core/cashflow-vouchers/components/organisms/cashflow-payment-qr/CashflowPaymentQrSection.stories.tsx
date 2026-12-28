import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { CashflowPaymentQrSection } from "./CashflowPaymentQrSection";

const company = {
  id: "acc-1",
  label: "VCB - 0011002233",
  bankCode: "VCB",
  bin: "970436",
  accountNumber: "0011002233",
  accountName: "CONG TY GREENWAY",
  logoUrl: null,
};

const meta: Meta<typeof CashflowPaymentQrSection> = {
  title: "Core/CashflowVouchers/CashflowPaymentQrSection",
  component: CashflowPaymentQrSection,
  args: {
    voucherType: "RECEIPT",
    amount: 1500000,
    value: {},
    defaultContent: "PT-001 51A12345",
    companyAccounts: [company],
    companyInfo: { companyName: "Greenway" },
    banks: {
      options: [
        { value: "970436", label: "VCB" },
        { value: "970422", label: "MB" },
      ],
    },
    onChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof CashflowPaymentQrSection>;

/** Phiếu thu: tài khoản công ty, QR để khách chuyển khoản. */
export const Receipt: Story = {};

/** Phiếu chi chưa nhập tài khoản nhận: hiện hướng dẫn. */
export const PaymentEmpty: Story = { args: { voucherType: "PAYMENT" } };

/** Phiếu chi đã có tài khoản nhận của nhà cung cấp. */
export const PaymentFilled: Story = {
  args: {
    voucherType: "PAYMENT",
    value: {
      qrBankBin: "970422",
      qrBankCode: "MB",
      qrAccountNumber: "9704000001",
      qrAccountName: "NCC AN PHAT",
    },
  },
};

/** Chỉ xem: không truyền `onChange`, các ô bị khóa. */
export const ReadOnly: Story = {
  args: {
    onChange: undefined,
    voucherType: "PAYMENT",
    value: {
      qrBankBin: "970422",
      qrBankCode: "MB",
      qrAccountNumber: "9704000001",
      qrAccountName: "NCC AN PHAT",
    },
  },
};

/** Cột hẹp của drawer khi xem: dòng thông tin, dưới là mã QR và logo. */
export const StackedReadOnly: Story = {
  args: { ...ReadOnly.args, stacked: true },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
