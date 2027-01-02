import type {
  PayrollBranch,
  PayrollLine,
  PayrollOverview,
  PayrollProfileRow,
  PayrollSetting,
  PayrollSheet,
  PayrollSummary,
  PayrollTotals,
} from "../domain/payroll.types";
import type {
  MyPayslip,
  PayrollPayments,
  PayrollSlip,
  PayslipLine,
} from "../domain/settlement.types";

export const PERIOD = "2027-01";
export const BRANCHES: PayrollBranch[] = [
  { id: "pq", code: "PQ", name: "Phổ Quang" },
  { id: "dt", code: "ĐT", name: "Đào Trí" },
];

export const sampleLine = (over: Partial<PayrollLine> = {}): PayrollLine => ({
  employeeId: "nv1",
  employeeCode: "NV1",
  fullName: "Nguyễn Văn An",
  employmentType: "OFFICIAL",
  terms: {
    baseSalary: 15_000_000,
    insured: true,
    insuranceSalary: 15_000_000,
    allowances: [],
    dependents: 0,
    taxMethod: "PROGRESSIVE",
  },
  attendance: { work: 24, unpaid: 2, overtimeTotal: 10 },
  items: [
    { kind: "COMMISSION", amount: 3_000_000, note: "tháng 12" },
    { kind: "ADVANCE", amount: 2_000_000, note: null },
  ],
  result: {
    salary: 13_846_154,
    overtimePay: 1_081_731,
    allowanceTotal: 1_000_000,
    itemIncome: 3_000_000,
    gross: 18_927_885,
    exempt: 0,
    insurance: {
      base: 15_000_000,
      employeeTotal: 1_575_000,
      employerTotal: 3_225_000,
    },
    taxable: 1_852_885,
    tax: 92_644,
    deductions: 2_000_000,
    net: 15_260_241,
    employerCost: 22_152_885,
    warnings: ["INSURANCE_BELOW_FLOOR"],
  },
  costs: [
    { branchId: "dt", branchName: "Đào Trí", amount: 13_291_731 },
    { branchId: "pq", branchName: "Phổ Quang", amount: 8_861_154 },
  ],
  ...over,
});

const TOTALS: PayrollTotals = {
  employees: 1,
  gross: 18_927_885,
  employeeInsurance: 1_575_000,
  employerInsurance: 3_225_000,
  tax: 92_644,
  deductions: 2_000_000,
  net: 15_260_241,
  employerCost: 22_152_885,
};
const ZERO = Object.fromEntries(
  Object.keys(TOTALS).map((key) => [key, 0]),
) as unknown as PayrollTotals;

export const sampleSheet = (
  over: Partial<PayrollSheet> = {},
): PayrollSheet => ({
  period: PERIOD,
  branch: BRANCHES[1],
  runId: null,
  status: "DRAFT",
  lockedAt: null,
  standardDays: 26,
  lines: [sampleLine()],
  missing: [],
  blockers: [],
  totals: TOTALS,
  journal: null,
  ...over,
});

export const sampleOverview = (): PayrollOverview => ({
  period: PERIOD,
  branches: BRANCHES.map((branch) => ({
    branch,
    runId: null,
    status: "DRAFT",
    lockedAt: null,
    missing: branch.id === "dt" ? 1 : 0,
    blockers: [],
    ...(branch.id === "dt" ? TOTALS : ZERO),
  })),
});

export const sampleSummary = (): PayrollSummary => ({
  from: PERIOD,
  to: PERIOD,
  groupBy: "BRANCH",
  rows: [
    {
      ...TOTALS,
      key: "dt",
      label: "ĐT · Đào Trí",
      runs: 1,
      costBorne: 13_291_731,
    },
    {
      ...ZERO,
      key: "pq",
      label: "PQ · Phổ Quang",
      runs: 0,
      costBorne: 8_861_154,
    },
  ],
});

export const sampleProfiles = (): PayrollProfileRow[] => [
  {
    employeeId: "nv1",
    employeeCode: "NV1",
    fullName: "Nguyễn Văn An",
    employmentType: "OFFICIAL",
    paidBy: null,
    profile: {
      ...sampleLine().terms,
      id: "p1",
      employeeId: "nv1",
      branchId: "dt",
      effectiveFrom: PERIOD,
      costSplits: [
        { branchId: "dt", percent: 60 },
        { branchId: "pq", percent: 40 },
      ],
      note: null,
    },
  },
  {
    employeeId: "nv2",
    employeeCode: "NV2",
    fullName: "Trần Thị Bình",
    employmentType: "APPRENTICE",
    paidBy: null,
    profile: null,
  },
  {
    employeeId: "nv3",
    employeeCode: "NV3",
    fullName: "Lê Văn Cường",
    employmentType: "OFFICIAL",
    paidBy: "Phổ Quang",
    profile: null,
  },
];

export const sampleSetting = (
  over: Partial<PayrollSetting> = {},
): PayrollSetting => ({
  id: "st1",
  effectiveFrom: PERIOD,
  note: null,
  approvedAt: null,
  updatedAt: "2027-01-01T00:00:00.000Z",
  rules: {
    employee: { social: 8, health: 1.5, unemployment: 1 },
    employer: {
      social: 17,
      health: 3,
      unemployment: 1,
      accident: 0.5,
      union: 0,
    },
    socialCap: 50_600_000,
    unemploymentCap: 114_000_000,
    insuranceFloor: 5_700_000,
    personalDeduction: 15_500_000,
    dependentDeduction: 6_200_000,
    brackets: [
      { upTo: 10_000_000, rate: 5 },
      { upTo: null, rate: 10 },
    ],
    flatTaxRate: 10,
    flatTaxThreshold: 2_000_000,
    overtimeRates: { weekday: 150, restDay: 200, holiday: 300 },
    overtimeExemption: "NONE",
    unpaidDaysNoInsurance: 14,
  },
  ...over,
});

export const sampleSlip = (over: Partial<PayrollSlip> = {}): PayrollSlip => ({
  employeeId: "nv1",
  status: "SENT",
  sentAt: "2027-02-05T03:00:00.000Z",
  answeredAt: null,
  onPaper: false,
  reason: null,
  reply: null,
  stale: false,
  ...over,
});

export const sampleMyPayslip = (over: Partial<MyPayslip> = {}): MyPayslip => {
  const line: PayslipLine = { ...sampleLine(), costs: undefined };
  line.result = {
    ...line.result,
    employerCost: undefined,
    warnings: undefined,
  };
  return {
    id: "s1",
    period: PERIOD,
    branchName: "Đào Trí",
    status: "SENT",
    sentAt: "2027-02-05T03:00:00.000Z",
    answeredAt: null,
    reason: null,
    reply: null,
    line,
    ...over,
  };
};

export const samplePayments = (
  over: Partial<PayrollPayments> = {},
): PayrollPayments => ({
  period: PERIOD,
  locked: true,
  lines: [
    {
      lineId: "l1",
      employeeId: "nv1",
      employeeCode: "NV1",
      fullName: "Nguyễn Văn An",
      net: 15_260_241,
      paid: 0,
      remaining: 15_260_241,
      matches: [],
    },
    {
      lineId: "l2",
      employeeId: "nv2",
      employeeCode: "NV2",
      fullName: "Trần Thị Bình",
      net: 10_000_000,
      paid: 1_000_000,
      remaining: 9_000_000,
      matches: [
        {
          id: "m1",
          lineId: "l2",
          voucherId: "v0",
          amount: 1_000_000,
          voucherCode: "PC-TM-001",
          date: "2027-02-01",
        },
      ],
    },
  ],
  vouchers: [
    {
      id: "v1",
      code: "PC-NH-010",
      date: "2027-02-10",
      source: "BANK",
      amount: 24_260_241,
      description: "Thanh toan luong thang 01.2027",
      matched: 0,
      suggestion: {
        reason: "ALL",
        items: [
          { lineId: "l1", amount: 15_260_241 },
          { lineId: "l2", amount: 9_000_000 },
        ],
      },
    },
  ],
  totals: { net: 25_260_241, paid: 1_000_000, remaining: 24_260_241 },
  ...over,
});
