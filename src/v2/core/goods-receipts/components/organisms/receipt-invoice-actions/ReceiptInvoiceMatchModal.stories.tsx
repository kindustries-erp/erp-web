import type { Meta, StoryObj } from "@storybook/react";
import {
  receiptCandidateFixture as candidate,
  receiptInvoiceTargetFixture as target,
} from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceMatchModal } from "./ReceiptInvoiceMatchModal";

const meta: Meta<typeof ReceiptInvoiceMatchModal> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceMatchModal",
  component: ReceiptInvoiceMatchModal,
  args: {
    target,
    data: {
      openQty: 10,
      items: [
        candidate(),
        candidate({
          linkId: "k2",
          documentNo: "0002",
          unitPrice: 50000,
          priceDiff: 0,
          sameSupplier: false,
        }),
      ],
      openOrders: [],
    },
    onSubmit: () => {},
    onRemove: () => {},
    onClose: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceMatchModal>;
export const Default: Story = {};
export const WithOpenOrders: Story = {
  args: {
    matched: [
      { id: "m1", qty: 6, receiptNo: "PNK-1", receiptDate: "2026-12-21" },
    ],
    data: {
      openQty: 4,
      items: [candidate({ documentNo: "PNK-2", openQty: 4 })],
      openOrders: [
        {
          orderId: "o1",
          orderNo: "PO-1",
          orderDate: "2026-12-20",
          remainingQty: 4,
        },
      ],
    },
    onReceiveOrder: () => {},
  },
};
export const Empty: Story = {
  args: { data: { openQty: 10, items: [], openOrders: [] } },
};
