import type { Meta, StoryObj } from "@storybook/react";
import { StockIssueForm } from "./StockIssueForm";

const t = (key: string, fallback?: string) => fallback ?? key;

const meta: Meta<typeof StockIssueForm> = {
  title: "V2/Core/InventoryMovements/StockIssueForm",
  component: StockIssueForm,
  args: {
    t,
    viewing: false,
    onChange: () => {},
    form: {
      voucherDate: "2026-12-20",
      partnerName: "Xưởng dịch vụ",
      remarks: "",
      lines: [
        {
          clientKey: "l1",
          itemCode: "PT-001",
          itemName: "Má phanh trước",
          unit: "Bộ",
          qty: "2",
          notes: "",
        },
      ],
    },
  },
};
export default meta;

type Story = StoryObj<typeof StockIssueForm>;

export const Editing: Story = {};

export const WithError: Story = { args: { error: "qty" } };

export const ViewingFromCase: Story = {
  args: {
    viewing: true,
    voucherNo: "XK-20261220-0001",
    sourceCode: "GR-PDV-000123",
    pendingReason: "INSUFFICIENT_STOCK",
    pendingItemCodes: ["PT-001"],
  },
};
