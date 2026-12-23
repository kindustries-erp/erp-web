import type {
  StatementReport,
  StatementRow,
  TrialBalance,
} from "../domain/financialStatements.types";

const months = (base: number) =>
  Array.from({ length: 12 }, (_, i) => base * (i + 1));

/** Số liệu mẫu cho stories và test (không phải dữ liệu thật). */
export const sampleB02Rows: StatementRow[] = [
  {
    code: "01",
    label: "Doanh thu bán hàng và cung cấp dịch vụ",
    kind: "line",
    months: months(1_000_000),
    total: 78_000_000,
  },
  {
    code: "02",
    label: "Các khoản giảm trừ doanh thu",
    kind: "line",
    level: 1,
    months: months(-20_000),
    total: -1_560_000,
  },
  {
    code: "10",
    label: "Doanh thu thuần",
    kind: "total",
    months: months(980_000),
    total: 76_440_000,
  },
  {
    code: "UNMAPPED",
    label: "Chưa phân loại",
    kind: "extra",
    months: months(0),
    total: 0,
  },
];

export const sampleB02Report: StatementReport = {
  form: "B02-DNN",
  regime: "TT133",
  year: 2026,
  rows: sampleB02Rows,
  notes: ["SOURCE_POSTED", "NO_CLOSING_911"],
};

const amounts = (debit: number, credit: number) => ({
  openingDebit: 0,
  openingCredit: 0,
  debit,
  credit,
  closingDebit: Math.max(debit - credit, 0),
  closingCredit: Math.max(credit - debit, 0),
});

export const sampleTrialBalance: TrialBalance = {
  dateFrom: "2026-01-01",
  dateTo: "2026-12-31",
  balanced: true,
  notes: ["SOURCE_POSTED", "NET_RECEIVABLE_PAYABLE"],
  totals: amounts(15_000_000, 15_000_000),
  lines: [
    {
      accountCode: "1111",
      accountName: "Tiền mặt",
      accountType: "ASSET",
      ...amounts(10_000_000, 0),
      children: [
        {
          accountId: "c1",
          accountCode: "1111011",
          accountName: "Tiền mặt PQ - sổ tài chính",
          ...amounts(6_000_000, 0),
        },
        {
          accountId: "c2",
          accountCode: "1111021",
          accountName: "Tiền mặt ĐT - sổ tài chính",
          ...amounts(4_000_000, 0),
        },
      ],
    },
    {
      accountCode: "131",
      accountName: "Phải thu khách hàng",
      accountType: "ASSET",
      ...amounts(5_000_000, 10_000_000),
      children: [],
    },
    {
      accountCode: "5113",
      accountName: "Doanh thu dịch vụ",
      accountType: "REVENUE",
      ...amounts(0, 5_000_000),
      children: [],
    },
  ],
};
