import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { INVOICE_ROWS } from "../domain/entities/invoiceShape.data";
import { InvoiceDetailDrawerById } from "./InvoiceDetailDrawerById";

const SAMPLE = INVOICE_ROWS.OUT[0]!;

/** Nạp sẵn chi tiết hóa đơn mẫu theo id để story không gọi API chi tiết. */
const seeded = () => {
  const client = new QueryClient();
  client.setQueryData(["finance-invoices", "detail", SAMPLE.id], SAMPLE);
  return client;
};

const meta: Meta<typeof InvoiceDetailDrawerById> = {
  title: "Modules/FinanceInvoice/InvoiceDetailDrawerById",
  component: InvoiceDetailDrawerById,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { invoiceId: SAMPLE.id, open: true, onClose: () => undefined },
};

export default meta;
type Story = StoryObj<typeof InvoiceDetailDrawerById>;

export const Loaded: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
