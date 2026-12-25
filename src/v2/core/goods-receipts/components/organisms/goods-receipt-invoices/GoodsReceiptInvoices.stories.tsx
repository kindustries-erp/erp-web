import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react";
import { V2ErpResource } from "@/v2/shared/types";
import {
  createReceiptInvoiceApiFixture,
  receiptInvoiceKeysFixture,
} from "../../../receiptInvoice.fixture";
import { GoodsReceiptInvoices } from "./GoodsReceiptInvoices";

const line = {
  id: "l1",
  itemCode: "PT-1",
  itemName: "Lọc dầu",
  unit: "Cái",
  qtyReceived: "10",
  unitCost: "50000",
  amount: "500000",
  notes: "",
};

const meta: Meta<typeof GoodsReceiptInvoices> = {
  title: "V2/core/goods-receipts/GoodsReceiptInvoices",
  component: GoodsReceiptInvoices,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    keys: receiptInvoiceKeysFixture,
    matching: {
      api: createReceiptInvoiceApiFixture(),
      permissionCollection: V2ErpResource.GARAGE_INVOICE_STOCK,
    },
    receipt: { id: "r1", label: "PNK-1" },
    lines: [
      {
        ...line,
        invoiceStatus: "PENDING",
        matchedQty: 6,
        matchedInvoices: [
          {
            id: "m1",
            invoiceId: "i1",
            invoiceNo: "0001",
            invoiceDate: "2026-12-25",
            sellerName: "Công ty phụ tùng A",
            qty: 6,
            matchedBy: "AUTO",
          },
        ],
      },
      { ...line, id: "l2", itemCode: "PT-2", invoiceStatus: "INVOICED" },
      {
        ...line,
        id: "l3",
        itemCode: "PT-3",
        invoiceStatus: "NO_INVOICE",
        noInvoiceQty: 10,
      },
    ],
  },
};
export default meta;

export const Default: StoryObj<typeof GoodsReceiptInvoices> = {};
