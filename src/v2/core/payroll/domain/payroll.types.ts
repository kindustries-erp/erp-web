import type {
  AttendanceBranch,
  AttendanceImportIssue,
  SheetStatus,
} from "@/v2/core/attendance";

export type PayrollBranch = AttendanceBranch;
export type TaxMethod = "PROGRESSIVE" | "FLAT" | "NONE";
export type OvertimeExemption = "NONE" | "PREMIUM" | "ALL";
export type PayItemKind =
  | "COMMISSION"
  | "PIECEWORK"
  | "BONUS"
  | "THIRTEENTH"
  | "OTHER_INCOME"
  | "PENALTY"
  | "ADVANCE"
  | "OTHER_DEDUCTION";
export type PayWarning =
  | "NO_ATTENDANCE"
  | "WORK_OVER_STANDARD"
  | "INSURANCE_SKIPPED"
  | "INSURANCE_BELOW_FLOOR"
  | "INSURANCE_BELOW_SALARY"
  | "NEGATIVE_NET";

export interface PayrollEmployee {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  employmentType: string | null;
}

export interface PayAllowance {
  name: string;
  amount: number;
  taxable: boolean;
  /** Tính theo ngày công thay vì trả trọn tháng. */
  byWorkDays: boolean;
}

export interface PayTerms {
  baseSalary: number;
  insured: boolean;
  insuranceSalary: number;
  allowances: PayAllowance[];
  dependents: number;
  taxMethod: TaxMethod;
}

export interface CostSplit {
  branchId: string;
  percent: number;
}

export interface PayrollProfile extends PayTerms {
  id: string;
  employeeId: string;
  branchId: string;
  effectiveFrom: string;
  costSplits: CostSplit[];
  note: string | null;
}

export type PayrollProfileInput = Omit<PayrollProfile, "id">;

export interface PayrollProfileRow extends PayrollEmployee {
  profile: PayrollProfile | null;
  /** Chi nhánh khác đang trả lương; khi đó API không trả số tiền. */
  paidBy: string | null;
}

export interface PayItem {
  kind: PayItemKind;
  amount: number;
  note: string | null;
}

export interface PayslipResult {
  salary: number;
  overtimePay: number;
  allowanceTotal: number;
  itemIncome: number;
  gross: number;
  exempt: number;
  insurance: { base: number; employeeTotal: number; employerTotal: number };
  taxable: number;
  tax: number;
  deductions: number;
  net: number;
  employerCost: number;
  warnings: PayWarning[];
}

export interface PayrollLine extends PayrollEmployee {
  terms: PayTerms;
  attendance: { work: number; unpaid: number; overtimeTotal: number };
  items: PayItem[];
  result: PayslipResult;
  costs: { branchId: string; branchName: string; amount: number }[];
}

export interface PayrollTotals {
  employees: number;
  gross: number;
  employeeInsurance: number;
  employerInsurance: number;
  tax: number;
  deductions: number;
  net: number;
  employerCost: number;
}

export interface PayrollSheet {
  period: string;
  branch: PayrollBranch;
  runId: string | null;
  status: SheetStatus;
  lockedAt: string | null;
  standardDays: number;
  lines: PayrollLine[];
  missing: PayrollEmployee[];
  blockers: string[];
  totals: PayrollTotals;
  /** Bút toán lương còn hiệu lực của kỳ đã chốt. */
  journal: { id: string; status: "PENDING" | "POSTED" } | null;
}

export const SUMMARY_GROUPS = ["BRANCH", "MONTH", "DEPARTMENT"] as const;
export type SummaryGroup = (typeof SUMMARY_GROUPS)[number];

export interface PayrollSummaryRow extends PayrollTotals {
  key: string;
  label: string;
  /** Số kỳ lương đã chốt. */
  runs: number;
  /** Chi phí thực chịu sau khi chia chi nhánh; `null` khi không được xem. */
  costBorne: number | null;
}

export interface PayrollSummary {
  from: string;
  to: string;
  groupBy: SummaryGroup;
  rows: PayrollSummaryRow[];
}

export interface PayrollBranchRow extends PayrollTotals {
  branch: PayrollBranch;
  runId: string | null;
  status: SheetStatus;
  lockedAt: string | null;
  missing: number;
  blockers: string[];
}

export interface PayrollOverview {
  period: string;
  branches: PayrollBranchRow[];
}

export interface StatutoryRules {
  employee: { social: number; health: number; unemployment: number };
  employer: {
    social: number;
    health: number;
    unemployment: number;
    accident: number;
    union: number;
  };
  socialCap: number;
  unemploymentCap: number;
  insuranceFloor: number;
  personalDeduction: number;
  dependentDeduction: number;
  brackets: { upTo: number | null; rate: number }[];
  flatTaxRate: number;
  flatTaxThreshold: number;
  overtimeRates: { weekday: number; restDay: number; holiday: number };
  overtimeExemption: OvertimeExemption;
  unpaidDaysNoInsurance: number;
}

export interface PayrollSetting {
  id: string;
  effectiveFrom: string;
  rules: StatutoryRules;
  note: string | null;
  approvedAt: string | null;
  updatedAt: string;
}

export interface PayrollImportResult {
  dryRun: boolean;
  totalRows: number;
  errorCount: number;
  warningCount: number;
  errors: AttendanceImportIssue[];
  warnings: AttendanceImportIssue[];
  employees: number;
}
