import type { Meta, StoryObj } from "@storybook/react";
import { StockTransferHint } from "./StockTransferHint";

const form = {
  voucherDate: "2026-12-25",
  remarks: "",
  fromWarehouseId: "w-main",
  branchId: "b1",
  toWarehouseId: "w-shop",
  toBranchId: "b1",
  lines: [],
};
const meta: Meta<typeof StockTransferHint> = {
  title: "V2/Core/InventoryMovements/StockTransferHint",
  component: StockTransferHint,
  args: { form, t: (key: string, fallback?: string) => fallback ?? key },
};
export default meta;

type Story = StoryObj<typeof StockTransferHint>;

export const CungChiNhanh: Story = {};
export const KhacChiNhanh: Story = {
  args: { form: { ...form, toBranchId: "b2" } },
};
export const DangChuyen: Story = { args: { status: "SENT" } };
