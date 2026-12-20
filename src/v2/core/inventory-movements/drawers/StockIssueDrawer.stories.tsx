import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { StockVoucherDetail } from "../domain/stockVoucher";
import { StockIssueDrawer } from "./StockIssueDrawer";
import type { StockIssueDrawerProps } from "./StockIssueDrawer.hook";

const detail = {
  id: "i1",
  voucherNo: "XK-20261220-0001",
  voucherDate: "2026-12-20",
  status: "DRAFT",
  partnerName: "Xưởng dịch vụ",
  branchId: null,
  totalAmount: 0,
  remarks: null,
  createdAt: "2026-12-20T00:00:00Z",
  sourceType: "GARAGE_CASE",
  sourceId: "c1",
  sourceCode: "GR-PDV-000123",
  pendingReason: "INSUFFICIENT_STOCK",
  pendingItemCodes: ["PT-001"],
  lines: [
    {
      id: "l1",
      lineNo: 1,
      itemCode: "PT-001",
      itemName: "Má phanh trước",
      unit: "Bộ",
      qty: 2,
      unitCost: null,
      amount: 0,
      direction: "OUT",
      notes: null,
    },
  ],
} as StockVoucherDetail;

const done = async () => detail;
const config = {
  api: { getVoucher: done },
  keys: {
    all: ["story-stock"],
    voucher: (type: string, id: string) => ["story-stock", type, id],
  },
  issue: {
    typeCode: "ISSUE",
    api: {
      create: done,
      update: done,
      post: done,
      cancel: done,
      remove: async () => {},
    },
    permissionCollection: "garage_stock_issues",
  },
} as unknown as StockIssueDrawerProps["config"];

const meta: Meta<typeof StockIssueDrawer> = {
  title: "V2/Core/InventoryMovements/StockIssueDrawer",
  component: StockIssueDrawer,
  args: { config, id: null, onClose: () => {} },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof StockIssueDrawer>;

export const Creating: Story = {};

export const PendingFromCase: Story = { args: { id: "i1" } };
