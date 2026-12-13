import type { DebtAnalytics } from "@/v2/core/debts";

const pair = (receivable: number, payable: number) => ({
  receivable,
  payable,
  net: receivable - payable,
});

/** Response analytics giả cho test trang (không phải dữ liệu thật). */
export const debtsAnalyticsFixture: DebtAnalytics = {
  summary: {
    totalReceivable: 100_000_000,
    paidReceivable: 60_000_000,
    remainingReceivable: 40_000_000,
    totalPayable: 80_000_000,
    paidPayable: 30_000_000,
    remainingPayable: 50_000_000,
    netBalance: -10_000_000,
    collectionRate: 60,
    paymentRate: 37.5,
  },
  agingComparison: [],
  timeHorizons: {
    nextWeekDue: pair(1_000_000, 0),
    nextMonthDue: pair(2_000_000, 0),
    overdue31To60: pair(3_000_000, 0),
    overdue61To90: pair(0, 0),
    criticalOverdue90Plus: pair(4_000_000, 0),
  },
  forecastHorizons: {
    next7Days: pair(0, 0),
    next30Days: pair(0, 0),
    expectedCashflow: pair(0, 0),
    defaultRiskProvision: { receivableRisk: 0, payableRisk: 0, netRisk: 0 },
  },
  cashTrend: [],
  topReceivableCustomers: [
    {
      groupBy: "vehicle",
      groupKey: "30A12345",
      licensePlates: ["30A12345"],
      accountKey: "MAIN",
      partnerCode: "30A12345",
      partnerName: "",
      totalAmount: 10_000_000,
      balanceAmount: 6_000_000,
      overdueAmount: 0,
      maxAgingDays: 12,
      caseCount: 1,
    },
  ],
  topPayableSuppliers: [],
};

/** Một dòng nhóm giả (theo xe) cho test bảng. */
export const debtGroupRow = (
  over: Partial<import("@/v2/core/debts").DebtGroupRow> = {},
): import("@/v2/core/debts").DebtGroupRow => ({
  groupBy: "vehicle",
  groupKey: "30A12345",
  groupLabel: "30A12345",
  licensePlates: ["30A12345"],
  chassisNumbers: "RLNVF1234",
  vehicleBrandNames: "VinFast",
  vehicleModelNames: "VF8",
  customerNames: "Khách mẫu A",
  customerCodes: "KH-01",
  partyNames: "Khách mẫu A",
  accountKey: "MAIN",
  branchExternalId: null,
  caseCount: 2,
  totalAmount: 12_000_000,
  paidAmount: 2_000_000,
  balanceAmount: 10_000_000,
  customerBalance: 10_000_000,
  insurerBalance: 0,
  supplierBalance: 0,
  commissionBalance: 0,
  latestDate: "2026-11-20",
  oldestDate: "2026-10-01",
  maxAgingDays: 63,
  aging0_30: 0,
  aging31_60: 4_000_000,
  aging61_90: 6_000_000,
  agingOver90: 0,
  ...over,
});
