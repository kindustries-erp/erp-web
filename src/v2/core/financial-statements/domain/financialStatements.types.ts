import type { V2AccountingRegime } from "@/v2/core/company-profile";

/** Sổ cần xem: tài chính (Y=1), quản trị (Y=0) hoặc cả hai (khớp API `STATEMENT_BOOKS`). */
export type StatementBook = "FINANCIAL" | "MANAGEMENT" | "ALL";
export const STATEMENT_BOOKS: StatementBook[] = [
  "FINANCIAL",
  "MANAGEMENT",
  "ALL",
];

export interface StatementScopeParams {
  book: StatementBook;
  includePending: boolean;
}

export type StatementRowKind = "line" | "total" | "extra";

/** Một chỉ tiêu B01/B02 theo tháng. */
export interface StatementRow {
  code: string;
  label: string;
  kind: StatementRowKind;
  level?: number;
  /** B02: phát sinh từng tháng. B01: số dư cuối từng tháng. */
  months: number[];
  /** B02: cả năm. B01: cuối năm. */
  total: number;
  /** B01: đầu năm. */
  opening?: number;
}

/** Mã ghi chú giới hạn số liệu do API trả, dịch qua `v2.financialStatements.notes.*`. */
export type StatementNoteCode =
  | "SOURCE_POSTED"
  | "SOURCE_WITH_PENDING"
  | "NET_RECEIVABLE_PAYABLE"
  | "NO_CLOSING_911"
  | "UNASSIGNED_BRANCH_EXCLUDED";

export interface StatementReport {
  form: string;
  regime: V2AccountingRegime;
  year: number;
  rows: StatementRow[];
  notes: StatementNoteCode[];
}

export interface TrialBalanceAmounts {
  openingDebit: number;
  openingCredit: number;
  debit: number;
  credit: number;
  closingDebit: number;
  closingCredit: number;
}

export interface TrialBalanceChild extends TrialBalanceAmounts {
  accountId: string;
  accountCode: string;
  accountName: string;
}

export interface TrialBalanceLine extends TrialBalanceAmounts {
  accountCode: string;
  accountName: string;
  accountType: string | null;
  children: TrialBalanceChild[];
}

export interface TrialBalance {
  dateFrom: string;
  dateTo: string;
  lines: TrialBalanceLine[];
  totals: TrialBalanceAmounts;
  balanced: boolean;
  notes: StatementNoteCode[];
}

export type FinancialStatementKind = "trial-balance" | "b02" | "b01";
