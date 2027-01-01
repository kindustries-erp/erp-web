import type {
  DebtAmounts,
  DebtGroupCaseRow,
  DebtGroupRow,
} from "../domain/types/debtGroup.types";
import type {
  DebtAnalyticsSummary,
  DebtMonth,
} from "../domain/types/debtAnalytics.types";

/** Dữ liệu mẫu cho test và story của lõi debts (không phải dữ liệu thật). */
export const debtAmountsFixture: DebtAmounts = {
  caseCount: 3,
  totalAmount: 12_500_000,
  paidAmount: 4_000_000,
  balanceAmount: 8_500_000,
  customerTotal: 7_000_000,
  customerPaid: 2_000_000,
  customerBalance: 5_000_000,
  insurerTotal: 5_500_000,
  insurerPaid: 2_000_000,
  insurerBalance: 3_500_000,
  supplierTotal: 0,
  supplierPaid: 0,
  supplierBalance: 0,
  commissionTotal: 0,
  commissionPaid: 0,
  commissionBalance: 0,
  latestDate: "2026-11-20",
  oldestDate: "2026-08-02",
  maxAgingDays: 123,
  aging0_30: 2_000_000,
  aging31_60: 1_500_000,
  aging61_90: 0,
  agingOver90: 5_000_000,
  invoiceRequired: 12_000_000,
  invoicedAmount: 8_000_000,
  invoiceMissing: 4_000_000,
  invoiceStatus: "PARTIAL",
};

export const debtGroupRowFixture: DebtGroupRow = {
  ...debtAmountsFixture,
  groupBy: "vehicle",
  groupKey: "30A12345",
  groupLabel: "30A12345",
  licensePlates: ["30A12345"],
  chassisNumbers: "RLNVF1234",
  vehicleBrandNames: "VinFast",
  vehicleModelNames: "VF8",
  customerNames: "Khách mẫu A",
  customerCodes: "KH001",
  partyNames: "Khách mẫu A, Bảo hiểm mẫu",
  accountKey: "MAIN",
  branchExternalId: null,
};

export const debtCaseRowFixture: DebtGroupCaseRow = {
  ...debtAmountsFixture,
  caseCount: 1,
  caseId: "00000000-0000-4000-8000-000000000001",
  caseCode: "PSC-0001",
  statusName: "Hoàn thành",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  partyNames: "Khách mẫu A",
};

export const debtSummaryFixture: DebtAnalyticsSummary = {
  totalReceivable: 100_000_000,
  paidReceivable: 60_000_000,
  remainingReceivable: 40_000_000,
  totalPayable: 80_000_000,
  paidPayable: 30_000_000,
  remainingPayable: 50_000_000,
  netBalance: -10_000_000,
  collectionRate: 60,
  paymentRate: 37.5,
  overCollected: 1_500_000,
  overCollectedCount: 2,
  overPaid: 0,
  overPaidCount: 0,
  supplierExcess: 7_000_000,
  supplierExcessCount: 3,
};

/** Hai tháng, tổng khớp `debtSummaryFixture`. */
export const debtMonthsFixture: DebtMonth[] = [
  {
    month: "2026-11",
    receivable: {
      total: 70_000_000,
      paid: 55_000_000,
      remaining: 15_000_000,
      caseCount: 6,
      remainingBy: { customer: 12_000_000, insurer: 3_000_000 },
    },
    payable: {
      total: 50_000_000,
      paid: 20_000_000,
      remaining: 30_000_000,
      caseCount: 3,
      remainingBy: {
        parts: 18_000_000,
        outsource: 8_000_000,
        commission: 4_000_000,
        unclassified: 2_000_000,
      },
    },
  },
  {
    month: "2026-12",
    receivable: {
      total: 30_000_000,
      paid: 5_000_000,
      remaining: 25_000_000,
      caseCount: 3,
      remainingBy: { customer: 20_000_000, insurer: 5_000_000 },
    },
    payable: {
      total: 30_000_000,
      paid: 10_000_000,
      remaining: 20_000_000,
      caseCount: 2,
      remainingBy: {
        parts: 11_000_000,
        outsource: 6_000_000,
        commission: 3_000_000,
        unclassified: 0,
      },
    },
  },
];
