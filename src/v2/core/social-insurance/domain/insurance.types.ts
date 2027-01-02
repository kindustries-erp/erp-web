import type { PayrollBranch } from "@/v2/core/payroll";

export type CompareStatus =
  | "MATCH"
  | "MISSING"
  | "EXTRA"
  | "BASE_DIFF"
  | "AMOUNT_DIFF";
export type ChangeKind = "INCREASE" | "DECREASE" | "BASE_CHANGE";

/** Một người: số trên ERP và số trên C12. */
export interface InsuranceRow {
  key: string;
  /** `null`: tháng này chưa nạp C12. */
  status: CompareStatus | null;
  employeeId: string | null;
  employeeCode: string | null;
  fullName: string;
  code: string | null;
  base: number | null;
  employee: number | null;
  employer: number | null;
  total: number | null;
  c12Base: number | null;
  c12Amount: number | null;
  /** C12 trừ ERP. */
  difference: number | null;
  note: string | null;
}

export interface InsuranceChange {
  kind: ChangeKind;
  employeeId: string;
  employeeCode: string;
  fullName: string;
  code: string | null;
  before: number;
  after: number;
}

export interface InsuranceTotals {
  people: number;
  base: number;
  employee: number;
  employer: number;
  total: number;
  c12Amount: number | null;
  mismatches: number;
  missingCodes: number;
}

interface InsuranceHead {
  branch: PayrollBranch;
  payrollLocked: boolean;
  statement: { fileName: string; uploadedAt: string } | null;
}

export interface InsuranceSheet extends InsuranceHead {
  period: string;
  rows: InsuranceRow[];
  /** `null` ở tháng đầu tiên của hệ thống. */
  changes: InsuranceChange[] | null;
  totals: InsuranceTotals;
}

export type InsuranceBranchRow = InsuranceHead & InsuranceTotals;

export interface InsuranceOverview {
  period: string;
  branches: InsuranceBranchRow[];
}
