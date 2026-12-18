import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoiceRow } from "@/v2/core/invoices";
import { invoiceOriginalPdfLookupKey } from "../../hooks/useInvoiceOriginalPdf";
import { InvoiceOriginalPdfPanel } from "./InvoiceOriginalPdfPanel";

const invoice = {
  id: "inv-story",
  direction: "IN",
  pdfSource: "failed",
  pdfError: "Captcha sai 3 lần",
  pdfFileKey: null,
} as unknown as InvoiceRow;

/** Nạp sẵn tra cứu để không gọi API. Bấm Tải lại sẽ gọi API thật. */
const seeded = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(invoiceOriginalPdfLookupKey(invoice.id), {
    invoiceId: invoice.id,
    invoiceNo: "8100897",
    providerCode: "MISA",
    providerName: "MISA meInvoice",
    msttcgp: "0101243150",
    lookupCode: "B1HEIRR8RGT",
    lookupUrl: "https://www.meinvoice.vn/tra-cuu",
    hints: [],
    pdfSource: "failed",
    pdfFileKey: null,
    pdfError: "Captcha sai 3 lần",
    hasXml: true,
  });
  return client;
};

const meta: Meta<typeof InvoiceOriginalPdfPanel> = {
  title: "Modules/InvoicesFinance/InvoiceOriginalPdfPanel",
  component: InvoiceOriginalPdfPanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { invoice, active: true, canEdit: true },
};

export default meta;
type Story = StoryObj<typeof InvoiceOriginalPdfPanel>;

export const Failed: Story = {};
export const ReadOnly: Story = { args: { canEdit: false } };
