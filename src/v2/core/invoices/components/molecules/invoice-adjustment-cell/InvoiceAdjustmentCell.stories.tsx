import type { Meta, StoryObj } from "@storybook/react";
import { mockInvoice } from "../../organisms/invoice-items-section/InvoiceItemsSection.mock";
import { InvoiceAdjustmentCell } from "./InvoiceAdjustmentCell";

const meta: Meta<typeof InvoiceAdjustmentCell> = {
  title: "Core/Invoices/InvoiceAdjustmentCell",
  component: InvoiceAdjustmentCell,
  args: { invoice: mockInvoice, onOpen: () => undefined },
};

export default meta;
type Story = StoryObj<typeof InvoiceAdjustmentCell>;

const adjusting = { ...mockInvoice, taxInvoiceStatus: 3, total: -527_214 };

export const None: Story = {};
export const Reduced: Story = {
  args: { invoice: { ...mockInvoice, adjustmentAmount: -6_480 } },
};
export const Matched: Story = {
  args: {
    invoice: {
      ...adjusting,
      relations: [
        { role: "ADJUSTS", id: "o", invoiceNo: "1827", matchId: "m" },
      ],
    },
  },
};
export const Unmatched: Story = { args: { invoice: adjusting } };
export const Replacement: Story = {
  args: {
    invoice: {
      ...mockInvoice,
      total: 1_171_122,
      relations: [
        { role: "REPLACES", id: "r", invoiceNo: "134", totalAmount: 1_157_055 },
      ],
    },
  },
};
