import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { cashflowRecordFixture } from "../../../test/cashflowVouchers.fixtures";
import { CashflowVoucherInfo } from "./CashflowVoucherInfo";

const meta: Meta<typeof CashflowVoucherInfo> = {
  title: "Core/CashflowVouchers/CashflowVoucherInfo",
  component: CashflowVoucherInfo,
  tags: ["autodocs"],
  args: { record: cashflowRecordFixture(), caseCode: "GR-PDV2611-0001" },
};

export default meta;
type Story = StoryObj<typeof CashflowVoucherInfo>;

export const Receipt: Story = {};

export const Payment: Story = {
  args: {
    record: cashflowRecordFixture({
      voucherCode: "PC-GARA-261204-002",
      voucherType: "PAYMENT",
      status: "PENDING",
      caseId: null,
      licensePlate: null,
      paymentContent: "9. Phụ tùng / vật tư",
      partnerName: "Nhà cung cấp mẫu",
    }),
    caseCode: null,
  },
};
