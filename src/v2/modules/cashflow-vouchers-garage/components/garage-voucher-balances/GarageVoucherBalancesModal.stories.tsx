import type { Meta, StoryObj } from "@storybook/react";
import { GarageVoucherBalancesModal } from "./GarageVoucherBalancesModal";

const balance = (id: string, code: string, used: number, adding: number) => ({
  ref: { type: "DEBT_GARAGE", id, code },
  total: 5_000_000,
  used,
  adding,
  remaining: 5_000_000 - used - adding,
});

const meta: Meta<typeof GarageVoucherBalancesModal> = {
  title: "Modules/CashflowVouchersGarage/GarageVoucherBalancesModal",
  component: GarageVoucherBalancesModal,
  args: {
    onClose: () => undefined,
    result: {
      voucherCode: "PT-GARA-261204-001",
      balances: [
        balance("d1", "GR-PDV2611-0001 - Khách mẫu A", 1_000_000, 1_500_000),
        balance("d2", "GR-PDV2610-0007 - Khách mẫu B", 0, 500_000),
      ],
    },
  },
};

export default meta;
type Story = StoryObj<typeof GarageVoucherBalancesModal>;

export const Saved: Story = {};

/** Hủy phiếu: phần đã trừ được trả lại nên số lần này âm. */
export const Cancelled: Story = {
  args: {
    result: {
      voucherCode: "PT-GARA-261204-001",
      balances: [
        balance("d1", "GR-PDV2611-0001 - Khách mẫu A", 2_500_000, -1_500_000),
      ],
    },
  },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
