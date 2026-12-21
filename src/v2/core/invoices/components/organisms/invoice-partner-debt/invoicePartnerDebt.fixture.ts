import type { InvoicePartnerDebt } from "../../../domain/invoicePartnerInsights.types";

/** Dữ liệu mẫu cho test và story; các số thỏa Phải thu − Đã thu + thu vượt = Còn lại. */
export const partnerDebtFixture: InvoicePartnerDebt = {
  asOf: "2026-12-20",
  totals: {
    invoiceCount: 12,
    invoiced: 100_000_000,
    collected: 62_000_000,
    remaining: 40_000_000,
    collectionRate: 62,
  },
  aging: {
    aging0_30: 25_000_000,
    aging31_60: 10_000_000,
    aging61_90: 4_000_000,
    agingOver90: 2_000_000,
  },
  notes: {
    unmatchedReduction: { count: 1, amount: -1_000_000 },
    overCollected: { count: 2, amount: 2_000_000 },
    inactiveInvoices: { count: 0, amount: 0 },
    offsetImbalance: 0,
  },
  months: [
    {
      month: "2026-10",
      invoiced: 60_000_000,
      collected: 20_000_000,
      balance: 40_000_000,
      collectionRate: 80.5,
    },
    {
      month: "2026-11",
      invoiced: 0,
      collected: 12_000_000,
      balance: 28_000_000,
    },
    {
      month: "2026-12",
      invoiced: 40_000_000,
      collected: 30_000_000,
      balance: 38_000_000,
      collectionRate: 35,
    },
  ],
};
