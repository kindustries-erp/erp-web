import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react";
import {
  createReceiptInvoiceApiFixture,
  receiptInvoiceKeysFixture,
} from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceDocumentModal } from "./ReceiptInvoiceDocumentModal";

const meta: Meta<typeof ReceiptInvoiceDocumentModal> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceDocumentModal",
  component: ReceiptInvoiceDocumentModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    api: createReceiptInvoiceApiFixture(),
    keys: receiptInvoiceKeysFixture,
    receipt: { id: "r1", label: "PNK-1" },
    onSubmit: () => {},
    onClose: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceDocumentModal>;
export const Default: Story = {};
export const Empty: Story = {
  args: {
    api: createReceiptInvoiceApiFixture({
      invoicesOfReceipt: async () => ({
        openLines: 2,
        openAmount: 1500000,
        supplierName: "Công ty phụ tùng A",
        items: [],
      }),
    }),
  },
};
