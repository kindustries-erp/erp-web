import type { Meta, StoryObj } from "@storybook/react";
import { emptyGoodsReceiptForm } from "@/v2/core/goods-receipts";
import { GoodsReceiptOrderCompare } from "./GoodsReceiptOrderCompare";

const form = {
  ...emptyGoodsReceiptForm(),
  orderGoodsAmount: 1000000,
  orderReceivedAmount: 300000,
  totalAmount: "500000",
};
const meta: Meta<typeof GoodsReceiptOrderCompare> = {
  title: "V2/Core/GoodsReceipts/GoodsReceiptOrderCompare",
  component: GoodsReceiptOrderCompare,
  args: { form, t: (key: string, fallback?: string) => fallback ?? key },
};
export default meta;
type Story = StoryObj<typeof GoodsReceiptOrderCompare>;

export const NhanMotPhan: Story = {};
export const CaoHonDonMua: Story = {
  args: { form: { ...form, totalAmount: "900000" } },
};
