import type { Meta, StoryObj } from "@storybook/react";
import "../garageCaseVouchers.locale";
import "../../../garageCases.locale";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { garageCaseVoucher as v } from "../mocks/garageCaseVouchers.fixture";
import { GarageCaseVoucherList } from "./GarageCaseVoucherList";

const meta: Meta<typeof GarageCaseVoucherList> = {
  title: "Core/CasesGarage/GarageCaseVoucherList",
  component: GarageCaseVoucherList,
  args: {
    actions: (
      <V2Button type="button" size="xs" variant="outline">
        Tạo phiếu thu/chi
      </V2Button>
    ),
  },
};

export default meta;

type Story = StoryObj<typeof GarageCaseVoucherList>;

export const WithVouchers: Story = {
  args: {
    outstanding: 2_000_000,
    items: [
      v({ id: "1", voucherCode: "PT-202612-001", amount: 3_000_000 }),
      v({
        id: "2",
        voucherCode: "PT-202612-002",
        status: "PENDING",
        payerType: "BH",
        partnerName: "Bảo hiểm A",
      }),
      v({
        id: "3",
        voucherCode: "PC-202612-001",
        voucherType: "PAYMENT",
        amount: 1_200_000,
        payerType: null,
        partnerName: "Phụ tùng B",
      }),
      v({ id: "4", voucherCode: "PT-202611-009", status: "CANCELLED" }),
    ],
  },
};
export const WithWarnings: Story = {
  args: {
    outstanding: 0,
    items: [
      v({
        id: "1",
        voucherCode: "PT-202612-001",
        amount: 3_000_000,
        warnings: ["SUSPECT_VOUCHER_DUPLICATE", "SUSPECT_VOUCHER_RECEIPT_OVER"],
      }),
      v({
        id: "2",
        voucherCode: "PT-202612-002",
        amount: 3_000_000,
        warnings: ["SUSPECT_VOUCHER_DUPLICATE", "SUSPECT_VOUCHER_RECEIPT_OVER"],
      }),
      v({
        id: "3",
        voucherCode: "PC-202612-001",
        voucherType: "PAYMENT",
        amount: 4_500_000,
        payerType: null,
        warnings: ["SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE"],
      }),
    ],
  },
};
export const Empty: Story = { args: { items: [], outstanding: null } };
export const Mobile: Story = {
  ...WithVouchers,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
