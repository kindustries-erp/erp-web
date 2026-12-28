import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoicePartnerLine, InvoiceRow } from "@/v2/core/invoices";
import { postingRulesKeys } from "@/v2/core/posting-rules";
import { InvoiceAccountingPanel } from "./InvoiceAccountingPanel";
import { InvoiceHistoryPanel } from "./InvoiceHistoryPanel";
import {
  partnerDebtQueryKey,
  partnerLinesQueryKey,
} from "../../api/queries/useInvoiceDrawerQueries";
import { InvoicePartnerDebtPanel } from "./InvoicePartnerDebtPanel";
import { InvoicePartnerInvoicesPanel } from "./InvoicePartnerInvoicesPanel";
import { InvoicePartnerLinesPanel } from "./InvoicePartnerLinesPanel";
import { partnerLinesInitialQuery } from "./InvoicePartnerLinesPanel.hook";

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

const line = (
  id: string,
  over: Partial<InvoicePartnerLine> = {},
): InvoicePartnerLine => ({
  id,
  invoiceId: "1474",
  invoiceNo: "1474",
  serialNo: "C26TAA",
  invoiceDate: "2026-12-01",
  isCounted: true,
  lineNo: 1,
  itemCode: "LOP-19",
  description: "Lốp xe 225/55R19",
  unit: "Cái",
  quantity: 2,
  unitPrice: 500_000,
  discountAmount: 0,
  preVatAmount: 1_000_000,
  vatRate: 0.08,
  vatAmount: 80_000,
  totalAmount: 1_080_000,
  computedFields: [],
  ...over,
});

const PARTNER = { taxCode: "0101243150", direction: "IN" } as const;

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
  client.setQueryData(postingRulesKeys.lookup(), [
    {
      id: "r1",
      scope: "INVOICE",
      direction: "IN",
      classificationCode: "*",
      isActive: true,
      lines: [
        { side: "DEBIT", accountSource: "FIXED", accountCode: "1561" },
        { side: "CREDIT", accountSource: "FIXED", accountCode: "331" },
      ],
    },
  ]);
  client.setQueryData(
    ["finance-invoices", "partner", "0101243150", "IN", 1, 20],
    { items: [row("1474"), row("1739", { taxInvoiceStatus: 4 })], total: 2 },
  );
  client.setQueryData(
    partnerLinesQueryKey(PARTNER, {
      ...partnerLinesInitialQuery(),
      summaryKeys: [
        "quantity",
        "discountAmount",
        "preVatAmount",
        "vatAmount",
        "totalAmount",
      ],
    }),
    {
      items: [
        line("l1", { computedFields: ["vatAmount", "totalAmount"] }),
        line("l2", {
          lineKind: "DISCOUNT",
          itemCode: null,
          description: "Chiết khấu thương mại",
          preVatAmount: -100_000,
          vatAmount: -8_000,
          totalAmount: -108_000,
        }),
        line("l3", { invoiceNo: "1739", isCounted: false }),
      ],
      total: 3,
      summaries: {},
      notes: {
        excludedLines: { count: 1, invoiceCount: 1, totalAmount: 1_080_000 },
        unmatchedInvoices: 1,
      },
    },
  );
  client.setQueryData(partnerDebtQueryKey(PARTNER), {
    asOf: "2026-12-20",
    totals: {
      invoiceCount: 2,
      invoiced: 2_160_000,
      collected: 1_080_000,
      remaining: 1_080_000,
      collectionRate: 50,
    },
    aging: {
      aging0_30: 1_080_000,
      aging31_60: 0,
      aging61_90: 0,
      agingOver90: 0,
    },
    notes: {
      unmatchedReduction: { count: 0, amount: 0 },
      overCollected: { count: 0, amount: 0 },
      inactiveInvoices: { count: 1, amount: 500_000 },
      offsetImbalance: 0,
    },
    months: [
      {
        month: "2026-12",
        invoiced: 2_160_000,
        collected: 1_080_000,
        balance: 1_080_000,
        collectionRate: 50,
      },
    ],
  });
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
  render: () => <InvoiceAccountingPanel invoice={row("posted")} />,
};
export const AccountingEmpty: Story = {
  render: () => <InvoiceAccountingPanel invoice={row("unposted")} />,
};
export const PartnerInvoices: Story = {
  render: () => <InvoicePartnerInvoicesPanel invoice={row("1474")} />,
};
export const PartnerLines: Story = {
  render: () => <InvoicePartnerLinesPanel invoice={PARTNER} />,
};
export const PartnerDebt: Story = {
  render: () => <InvoicePartnerDebtPanel invoice={PARTNER} />,
};
export const PartnerDebtNoTaxCode: Story = {
  render: () => (
    <InvoicePartnerDebtPanel invoice={{ taxCode: "", direction: "IN" }} />
  ),
};
export const HistoryLoadFailed: Story = {
  render: () => (
    <InvoiceHistoryPanel items={[]} loading={false} error={new Error("500")} />
  ),
};
