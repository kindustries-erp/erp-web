import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoicePartnerDebt } from "@/v2/core/invoices";
import { invoiceDebtsKeys } from "../../api/queries/invoiceDebtsKeys";
import type { InvoiceDebt } from "../../domain/entities/invoiceDebt";
import { PartnerDebtDrawer } from "./PartnerDebtDrawer";

const row: InvoiceDebt = {
  id: "0101234567",
  taxCode: "0101234567",
  partnerName: "Công ty TNHH Mẫu",
  invoiceCount: 3,
  totalAmount: 180_000_000,
  paidAmount: 60_000_000,
  balanceAmount: 120_000_000,
  maxAgingDays: 75,
  lastInvoiceDate: "2026-11-20",
  partnerId: "p-1",
  ledgerDebit: 2500,
  ledgerCredit: 700,
  ledgerBalance: 1800,
  ledgerBalanceY1: 1500,
  ledgerBalanceY0: 300,
  pendingBalance: 1800,
  differenceAmount: 300,
};

const analysis: InvoicePartnerDebt = {
  asOf: "2026-12-24",
  totals: {
    invoiceCount: 3,
    invoiced: 180_000_000,
    collected: 60_000_000,
    remaining: 120_000_000,
    collectionRate: 33.3,
  },
  aging: {
    aging0_30: 0,
    aging31_60: 70_000_000,
    aging61_90: 50_000_000,
    agingOver90: 0,
  },
  notes: {
    unmatchedReduction: { count: 0, amount: 0 },
    overCollected: { count: 0, amount: 0 },
    inactiveInvoices: { count: 0, amount: 0 },
    offsetImbalance: 0,
  },
  months: [
    {
      month: "2026-10",
      invoiced: 110_000_000,
      collected: 60_000_000,
      balance: 50_000_000,
    },
    {
      month: "2026-11",
      invoiced: 70_000_000,
      collected: 0,
      balance: 120_000_000,
    },
  ],
};

const invoices = {
  items: [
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
      remainingAmount: 50_000_000,
    },
  ],
  pagination: {
    page: 1,
    pageSize: 20,
    total: 2,
    totalPages: 1,
    next: null,
    previous: null,
  },
};

/** Nạp sẵn dữ liệu vào cache để story không gọi API. */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  const scope = {
    taxCode: row.taxCode as string,
    partnerType: "CUSTOMER" as const,
  };
  client.setQueryData(invoiceDebtsKeys.partner(scope, "analysis"), analysis);
  client.setQueryData(
    invoiceDebtsKeys.partner(scope, "invoices", 1, 20),
    invoices,
  );
  return client;
};

const meta: Meta<typeof PartnerDebtDrawer> = {
  title: "Modules/InvoiceDebts/PartnerDebtDrawer",
  component: PartnerDebtDrawer,
  args: {
    target: { partnerType: "CUSTOMER", row, invoiceFlag: "" },
    onClose: () => undefined,
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PartnerDebtDrawer>;

export const Receivable: Story = {};
export const Closed: Story = { args: { target: null } };
