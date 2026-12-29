import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceDirectionBadge } from "./InvoiceDirectionBadge";

const meta: Meta<typeof InvoiceDirectionBadge> = {
  title: "V2/Core/Invoices/InvoiceDirectionBadge",
  component: InvoiceDirectionBadge,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof InvoiceDirectionBadge>;

export const Incoming: Story = { args: { direction: "IN" } };
export const Outgoing: Story = { args: { direction: "OUT" } };
