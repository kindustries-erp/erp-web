import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoiceRow } from "@/v2/core/invoices";
import { InvoiceAccountingPanel } from "./InvoiceAccountingPanel";
import { InvoiceHistoryPanel } from "./InvoiceHistoryPanel";
import { InvoicePartnerInvoicesPanel } from "./InvoicePartnerInvoicesPanel";

const row = (id: string, over: Partial<InvoiceRow> = {}) =>
  ({
    id,
    direction: "IN",
    taxCode: "0101243150",
    serialNo: "C26TAA",
    invoiceNo: id,
    invoiceDate: "2026-12-01",
    preVatAmount: 1_000_000,
    vatAmount: 80_000,
    totalAmount: 1_080_000,
    ...over,
  }) as unknown as InvoiceRow;

/** Nạp sẵn dữ liệu để không gọi API. */
const seeded = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(["finance-invoices", "journal-entry", "posted"], {
    id: "j1",
    entryNo: "BT-01",
    entryDate: "2026-12-01",
    status: "POSTED",
    lines: [
      { id: "l1", accountCode: "156", debit: 1_000_000, credit: 0 },
      { id: "l2", accountCode: "1331", debit: 80_000, credit: 0 },
      { id: "l3", accountCode: "331", debit: 0, credit: 1_080_000 },
    ],
  });
  client.setQueryData(["finance-invoices", "journal-entry", "unposted"], null);
  client.setQueryData(
    ["finance-invoices", "partner", "0101243150", "IN", 1, 20],
    { items: [row("1474"), row("1739", { taxInvoiceStatus: 4 })], total: 2 },
  );
  return client;
};

const meta: Meta = {
  title: "Modules/InvoicesFinance/InvoiceDrawerPanels",
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

export const Accounting: Story = {
  render: () => <InvoiceAccountingPanel invoiceId="posted" />,
};
export const AccountingEmpty: Story = {
  render: () => <InvoiceAccountingPanel invoiceId="unposted" />,
};
export const PartnerInvoices: Story = {
  render: () => <InvoicePartnerInvoicesPanel invoice={row("1474")} />,
};
export const HistoryLoadFailed: Story = {
  render: () => (
    <InvoiceHistoryPanel items={[]} loading={false} error={new Error("500")} />
  ),
};
