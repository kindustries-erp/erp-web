import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "../../garageCashflow.locale";
import { garageCashflowKeys } from "../../api/queries/garageCashflowKeys";
import { GarageCashflowPaymentQr } from "./GarageCashflowPaymentQr";

/** Nạp sẵn tài khoản công ty để story không gọi API; danh mục ngân hàng, hồ sơ công ty dùng dữ liệu rỗng. */
const seeded = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  client.setQueryData(garageCashflowKeys.companyAccounts(), [
    {
      id: "acc-1",
      label: "VCB - 0011002233",
      bankCode: "VCB",
      bin: "970436",
      accountNumber: "0011002233",
      accountName: "CONG TY GREENWAY",
      logoUrl: null,
    },
  ]);
  return client;
};

const meta: Meta<typeof GarageCashflowPaymentQr> = {
  title: "Modules/CashflowVouchersGarage/GarageCashflowPaymentQr",
  component: GarageCashflowPaymentQr,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    voucherType: "RECEIPT",
    amount: 1500000,
    value: {},
    defaultContent: "PT-001 51A12345",
    onChange: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowPaymentQr>;

export const Receipt: Story = {};

export const Payment: Story = { args: { voucherType: "PAYMENT" } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
