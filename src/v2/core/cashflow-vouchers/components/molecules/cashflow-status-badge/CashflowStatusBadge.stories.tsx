import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { CashflowVoucherStatus } from "../../../domain/types/cashflowVoucher.types";
import { CashflowStatusBadge } from "./CashflowStatusBadge";

const meta: Meta<typeof CashflowStatusBadge> = {
  title: "Core/CashflowVouchers/CashflowStatusBadge",
  component: CashflowStatusBadge,
  tags: ["autodocs"],
  args: { status: CashflowVoucherStatus.PAID, voucherType: "RECEIPT" },
};

export default meta;
type Story = StoryObj<typeof CashflowStatusBadge>;

export const Default: Story = {};

/** Mọi trạng thái theo hai loại phiếu (nhãn Thu / Chi khác nhau). */
export const AllStatuses: Story = {
  render: () => (
    <V2Stack gap="sm">
      {(["RECEIPT", "PAYMENT"] as const).map((type) => (
        <V2Stack key={type} gap="xs" className="flex-row flex-wrap">
          {Object.values(CashflowVoucherStatus).map((status) => (
            <CashflowStatusBadge
              key={status}
              status={status}
              voucherType={type}
            />
          ))}
        </V2Stack>
      ))}
    </V2Stack>
  ),
};
