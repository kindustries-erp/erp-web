import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceMoneyCell } from "./InvoiceMoneyCell";

const meta: Meta<typeof InvoiceMoneyCell> = {
  title: "Core/Invoices/InvoiceMoneyCell",
  component: InvoiceMoneyCell,
  args: { value: 10_800_000 },
};

export default meta;
type Story = StoryObj<typeof InvoiceMoneyCell>;

export const Default: Story = {};
export const NotCounted: Story = { args: { counted: false } };
export const Adjusted: Story = { args: { remainingAfter: 9_853_020 } };
