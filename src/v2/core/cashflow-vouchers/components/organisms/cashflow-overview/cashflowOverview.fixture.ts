import type { CashflowOverviewData } from "../../../domain/types/cashflowOverview.types";

/** Số liệu mẫu cho story và test. */
export const cashflowOverviewFixture: CashflowOverviewData = {
  openingBalance: 1_620_000_000,
  closingBalance: 1_980_000_000,
  totals: { cashIn: 1_980_000_000, cashOut: 1_620_000_000, count: 119 },
  compare: { cashIn: 1_740_000_000, cashOut: 1_810_000_000, count: 102 },
  unclassifiedCount: 40,
  months: Array.from({ length: 12 }, (_, i) => ({
    month: `2026-${String(i + 1).padStart(2, "0")}`,
    cashIn: (1_400 + i * 50) * 1_000_000,
    cashOut: (1_300 + i * 30) * 1_000_000,
    balance: (900 + i * 90) * 1_000_000,
  })),
  purposesIn: [
    { purpose: "CUSTOMER_PAYMENT", amount: 1_500_000_000 },
    { purpose: null, amount: 480_000_000 },
  ],
  purposesOut: [
    { purpose: "SUPPLIER_PAYMENT", amount: 1_100_000_000 },
    { purpose: "SALARY", amount: 520_000_000 },
  ],
  accounts: [
    {
      id: "a1",
      sourceType: "BANK",
      name: "Ngân hàng Ví dụ",
      accountNumber: "0001",
      balance: 1_900_000_000,
    },
    {
      id: "c1",
      sourceType: "CASH",
      name: "Quỹ tiền mặt",
      accountNumber: null,
      balance: 80_000_000,
    },
  ],
  topOut: [
    {
      id: "v1",
      date: "2026-12-05",
      sourceType: "BANK",
      partnerName: "Nhà cung cấp Ví dụ",
      description: "Thanh toán tiền hàng",
      amount: 300_000_000,
    },
  ],
};
