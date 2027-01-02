import type {
  InsuranceOverview,
  InsuranceRow,
  InsuranceSheet,
} from "../domain/insurance.types";

export const PERIOD = "2027-02";
const BRANCHES = [
  { id: "pq", code: "PQ", name: "Phổ Quang" },
  { id: "dt", code: "ĐT", name: "Đào Trí" },
];

export const sampleRow = (over: Partial<InsuranceRow> = {}): InsuranceRow => ({
  key: "nv1",
  status: "AMOUNT_DIFF",
  employeeId: "nv1",
  employeeCode: "NV1",
  fullName: "Nguyễn Văn An",
  code: null,
  base: 15_000_000,
  employee: 1_575_000,
  employer: 3_195_000,
  total: 4_770_000,
  c12Base: 15_000_000,
  c12Amount: 4_800_000,
  difference: 30_000,
  note: null,
  ...over,
});

export const sampleSheet = (
  over: Partial<InsuranceSheet> = {},
): InsuranceSheet => ({
  period: PERIOD,
  branch: BRANCHES[1],
  payrollLocked: true,
  statement: { fileName: "c12-02.xlsx", uploadedAt: "2027-03-05T03:00:00Z" },
  rows: [
    sampleRow(),
    sampleRow({
      key: "c12:0123456789",
      status: "EXTRA",
      employeeId: null,
      employeeCode: null,
      fullName: "Trần Thị Bình",
      code: "0123456789",
      base: null,
      employee: null,
      employer: null,
      total: null,
      c12Amount: 1_000_000,
      difference: 1_000_000,
    }),
  ],
  changes: [
    {
      kind: "INCREASE",
      employeeId: "nv1",
      employeeCode: "NV1",
      fullName: "Nguyễn Văn An",
      code: null,
      before: 0,
      after: 15_000_000,
    },
  ],
  totals: {
    people: 1,
    base: 15_000_000,
    employee: 1_575_000,
    employer: 3_195_000,
    total: 4_770_000,
    c12Amount: 5_800_000,
    mismatches: 2,
    missingCodes: 1,
  },
  ...over,
});

export const sampleOverview = (): InsuranceOverview => {
  const { totals, statement } = sampleSheet();
  const zero = { ...totals };
  for (const key of Object.keys(zero) as (keyof typeof zero)[]) zero[key] = 0;
  return {
    period: PERIOD,
    branches: [
      {
        branch: BRANCHES[0],
        payrollLocked: false,
        statement: null,
        ...zero,
        c12Amount: null,
      },
      { branch: BRANCHES[1], payrollLocked: true, statement, ...totals },
    ],
  };
};
