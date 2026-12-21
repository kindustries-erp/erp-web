import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceItemsSection } from "./InvoiceItemsSection";
import {
  mockAdjustedLines,
  mockInvoice,
  mockLine,
  mockNoteLine,
} from "./InvoiceItemsSection.mock";

const meta: Meta<typeof InvoiceItemsSection> = {
  title: "Core/Invoices/InvoiceItemsSection",
  component: InvoiceItemsSection,
  args: {
    invoice: mockInvoice,
    state: { items: [mockNoteLine, mockLine()] },
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceItemsSection>;

export const Default: Story = {};

export const WithDiscount: Story = {
  args: {
    invoice: { ...mockInvoice, discountAmount: 5000 },
    state: { items: [mockLine({ discountAmount: 5000 })] },
  },
};

export const Adjusted: Story = {
  args: {
    state: {
      items: [mockLine(), mockLine({ id: "i2" })],
      adjusted: mockAdjustedLines,
    },
  },
};

export const ComputedAmounts: Story = {
  args: {
    state: {
      items: [
        mockLine({ computedFields: ["vatAmount", "totalAmount"] }),
        mockLine({
          id: "ck",
          description: "Chiết khấu thương mại",
          lineKind: "DISCOUNT",
        }),
      ],
    },
  },
};

export const Empty: Story = { args: { state: { items: [] } } };

export const Loading: Story = { args: { state: { loading: true } } };

export const LoadError: Story = {
  args: { state: { error: "Mất kết nối", onRetry: () => undefined } },
};

export const ManyLines: Story = {
  args: {
    state: {
      items: Array.from({ length: 488 }, (_, i) =>
        mockLine({ id: `i${i}`, lineNo: i + 1, description: `Hàng ${i + 1}` }),
      ),
    },
  },
};
