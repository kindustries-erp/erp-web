import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Meta, StoryObj } from "@storybook/react";
import { V2ErpResource } from "@/v2/shared/types";
import {
  createReceiptInvoiceApiFixture,
  receiptInvoiceKeysFixture,
} from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceActions } from "./ReceiptInvoiceActions";

const meta: Meta<typeof ReceiptInvoiceActions> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceActions",
  component: ReceiptInvoiceActions,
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
    action: { type: "confirmNoInvoice", lineIds: ["l1", "l2"] },
    onAction: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceActions>;
export const ConfirmNoInvoice: Story = {};
export const PickInvoice: Story = {
  args: {
    action: { type: "pickInvoice", receipt: { id: "r1", label: "PNK-1" } },
  },
};
