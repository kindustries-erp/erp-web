import type { Meta, StoryObj } from "@storybook/react";
import { receiptInvoiceOptionsFixture as options } from "../../../receiptInvoice.fixture";
import { ReceiptInvoiceOptionList } from "./ReceiptInvoiceOptionList";

const meta: Meta<typeof ReceiptInvoiceOptionList> = {
  title: "V2/core/goods-receipts/ReceiptInvoiceOptionList",
  component: ReceiptInvoiceOptionList,
  args: {
    data: options,
    search: "",
    value: options.items[0]?.invoiceId ?? null,
    onSearch: () => {},
    onChange: () => {},
  },
};
export default meta;

type Story = StoryObj<typeof ReceiptInvoiceOptionList>;
export const Default: Story = {};
export const Loading: Story = { args: { data: undefined, loading: true } };
export const NotFound: Story = {
  args: { data: { ...options, items: [] }, search: "999" },
};
