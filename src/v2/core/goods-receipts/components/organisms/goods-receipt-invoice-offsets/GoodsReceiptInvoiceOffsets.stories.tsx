import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react";
import { createGoodsReceiptKeys } from "../../../api/goodsReceiptKeys";
import type { GoodsReceiptFormLine } from "../../../domain/goodsReceiptLine";
import { GoodsReceiptInvoiceOffsets } from "./GoodsReceiptInvoiceOffsets";

const meta: Meta<typeof GoodsReceiptInvoiceOffsets> = {
  title: "V2/core/goods-receipts/GoodsReceiptInvoiceOffsets",
  component: GoodsReceiptInvoiceOffsets,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    receiptId: "receipt-1",
    lines: [{ id: "line-1", itemCode: "PT-001" }] as GoodsReceiptFormLine[],
    config: {
      keys: createGoodsReceiptKeys(["story-receipts"]),
      invoiceOffsets: async () => [
        {
          receiptLineId: "line-1",
          qty: 3,
          invoiceId: "inv-1",
          invoiceNo: "0001234",
          invoiceDate: "2026-12-24",
          sellerName: "Công ty phụ tùng A",
        },
      ],
    },
  },
};
export default meta;

export const Default: StoryObj<typeof GoodsReceiptInvoiceOffsets> = {};
