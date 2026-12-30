import type { CashflowMonthFlow } from "../domain/types/cashflowOverview.types";
import type {
  CashflowDashboardSummary,
  CashflowDuplicateItem,
  CashflowDuplicateResult,
  CashflowVoucherAllocation,
  CashflowVoucherRecord,
} from "../domain/types/cashflowVoucher.types";

/** Dữ liệu giả cho story và test (không phải dữ liệu thật). */
export const cashflowRecordFixture = (
  over: Partial<CashflowVoucherRecord> = {},
): CashflowVoucherRecord => ({
  id: "00000000-0000-4000-8000-000000000101",
  voucherCode: "PT-GARA-261204-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-04",
  amount: 1_500_000,
  caseId: "00000000-0000-4000-8000-000000000001",
  licensePlate: "30A12345",
  paymentMethod: "Chuyển khoản",
  paymentContent: "1. KH thanh toán",
  partnerName: "Khách mẫu A",
  payerType: "KH",
  note: "Thanh toán đợt 1",
  source: "NATIVE",
  createdBy: null,
  createdAt: "2026-12-04T08:00:00.000Z",
  warnings: [],
  ...over,
});

export const cashflowSummaryFixture: CashflowDashboardSummary = {
  receiptPaid: 426_832_816,
  paymentPaid: 83_193_800,
  netPaid: 343_639_016,
  receiptExpected: 12_000_000,
  paymentExpected: 5_000_000,
  voucherCount: 38,
};

export const cashflowAllocationsFixture: CashflowVoucherAllocation[] = [
  {
    id: "a-1",
    debtId: "d-1",
    caseCode: "GR-PDV2611-0001",
    licensePlate: "30A12345",
    direction: "RECEIVABLE",
    partyCode: "KH0001",
    partyName: "Khách mẫu A",
    amount: 1_000_000,
    transDate: "2026-12-04",
    reversedAt: "2026-12-04T09:00:00.000Z",
    reversalOfId: null,
  },
  {
    id: "a-2",
    debtId: "d-1",
    caseCode: "GR-PDV2611-0001",
    licensePlate: "30A12345",
    direction: "RECEIVABLE",
    partyCode: "KH0001",
    partyName: "Khách mẫu A",
    amount: -1_000_000,
    transDate: "2026-12-04",
    reversedAt: null,
    reversalOfId: "a-1",
  },
  {
    id: "a-3",
    debtId: "d-1",
    caseCode: "GR-PDV2611-0001",
    licensePlate: "30A12345",
    direction: "RECEIVABLE",
    partyCode: "KH0001",
    partyName: "Khách mẫu A",
    amount: 1_500_000,
    transDate: "2026-12-04",
    reversedAt: null,
    reversalOfId: null,
  },
];

const dupItem = (
  over: Partial<CashflowDuplicateItem>,
): CashflowDuplicateItem => ({
  id: "dup-1",
  voucherCode: "PT-GARA-261203-004",
  voucherType: "RECEIPT",
  amount: 1_500_000,
  transDate: "2026-12-03",
  licensePlate: "30A12345",
  caseCode: "GR-PDV2611-0001",
  partnerName: "Khách mẫu A",
  ...over,
});

export const cashflowDuplicatesFixture: CashflowDuplicateResult = {
  sameCase: { items: [dupItem({})], total: 1 },
  samePlate: {
    items: [dupItem({ id: "dup-2", voucherCode: "PT-GARA-261128-002" })],
    total: 1,
  },
  nearbyDate: { items: [], total: 0 },
};

/** Hai tháng cuối, tháng 11 chi nhiều hơn thu. */
export const cashflowMonthsFixture: CashflowMonthFlow[] = [
  { month: "2026-10", cashIn: 437_500_000, cashOut: 253_100_000 },
  { month: "2026-11", cashIn: 200_000_000, cashOut: 307_000_000 },
  { month: "2026-12", cashIn: 426_832_816, cashOut: 83_193_800 },
];
