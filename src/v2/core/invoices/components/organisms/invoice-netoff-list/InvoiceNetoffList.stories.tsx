import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceNetoffList } from "./InvoiceNetoffList";

const meta: Meta<typeof InvoiceNetoffList> = {
  title: "V2/Core/Invoices/InvoiceNetoffList",
  component: InvoiceNetoffList,
  args: { onReverse: () => undefined },
};
export default meta;

type Story = StoryObj<typeof InvoiceNetoffList>;

export const Allocated: Story = {
  args: {
    hiddenAmount: 500000,
    items: [
      {
        id: "a1",
        sourceType: "BANK",
        code: "BNK-0001",
        transDate: "2026-12-01",
        description: "Thanh toán hóa đơn 123",
        amount: 1500000,
        origin: "NATIVE",
        canReverse: true,
      },
    ],
  },
};

export const Empty: Story = { args: { items: [] } };
