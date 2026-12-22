import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceComputedAmount } from "./InvoiceComputedAmount";

const meta: Meta<typeof InvoiceComputedAmount> = {
  title: "Core/Invoices/InvoiceComputedAmount",
  component: InvoiceComputedAmount,
  args: { value: "10.167", field: "vatAmount", computed: true },
};

export default meta;
type Story = StoryObj<typeof InvoiceComputedAmount>;

export const Vat: Story = {};
export const Total: Story = { args: { field: "totalAmount" } };
export const UnitPrice: Story = { args: { field: "unitPrice" } };
export const FromSource: Story = { args: { computed: false } };
