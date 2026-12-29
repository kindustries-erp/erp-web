import type { Meta, StoryObj } from "@storybook/react";
import { debtOf, flowOf, nettingIssue } from "../../test/flowOf";
import { GarageVoucherImpact } from "./GarageVoucherImpact";

const meta: Meta<typeof GarageVoucherImpact> = {
  title: "Modules/CashflowVouchersGarage/GarageVoucherImpact",
  component: GarageVoucherImpact,
  args: {
    message: "Phiếu PT-0012 sẽ chuyển sang Đã hủy. Không hoàn tác được.",
    impact: {
      data: {
        ...flowOf(null, [debtOf("1", -10_000_000)]),
        issues: [
          nettingIssue(
            "Gỡ phần cấn sao kê BNK-0720 với hóa đơn HĐ 102: 10.000.000 đ",
          ),
        ],
      },
      isFetching: false,
      error: null,
    },
  },
};

export default meta;
type Story = StoryObj<typeof GarageVoucherImpact>;

export const Default: Story = {};
export const Loading: Story = {
  args: { impact: { isFetching: true, error: null } },
};
export const Failed: Story = {
  args: { impact: { isFetching: false, error: new Error("network") } },
};
