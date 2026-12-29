import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invoiceDebtsKeys } from "../../api/queries/invoiceDebtsKeys";
import { PartnerDebtInvoices } from "./PartnerDebtInvoices";

const scope = { taxCode: "0101234567", partnerType: "SUPPLIER" as const };

const pagination = (total: number) => ({
  page: 1,
  pageSize: 20,
  total,
  totalPages: 1,
  next: null,
  previous: null,
});

const invoices = [
  {
    id: "i2",
    serialNo: "C26TAA",
    invoiceNo: "000218",
    invoiceDate: "2026-11-20",
    totalAmount: 70_000_000,
    remainingAmount: 70_000_000,
  },
  {
    id: "i1",
    serialNo: "C26TAA",
    invoiceNo: "000174",
    invoiceDate: "2026-10-09",
    totalAmount: 110_000_000,
    remainingAmount: 0,
  },
];

/** Nạp sẵn dữ liệu vào cache để story không gọi API. */
const seededClient = (items: typeof invoices) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(invoiceDebtsKeys.partner(scope, "invoices", 1, 20), {
    items,
    pagination: pagination(items.length),
  });
  return client;
};

const meta: Meta<typeof PartnerDebtInvoices> = {
  title: "Modules/InvoiceDebts/PartnerDebtInvoices",
  component: PartnerDebtInvoices,
  args: { scope },
};

export default meta;
type Story = StoryObj<typeof PartnerDebtInvoices>;

export const WithInvoices: Story = {
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient(invoices)}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export const Empty: Story = {
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient([])}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
