import type { CashflowSourceType } from "./cashflowManagement.dto";

/** Việc API sẽ làm với một dòng: ghi mới, cập nhật, bỏ qua vì đã có, hoặc nghi trùng (người dùng quyết định). */
export type CashflowImportRowStatus =
  | "NEW"
  | "UPDATE"
  | "DUPLICATE"
  | "SUSPECT";

export interface CashflowImportPreviewRow {
  key: string;
  fileIndex: number;
  rowNumber: number;
  status: CashflowImportRowStatus;
  transactedAt: string;
  transDate: string;
  referenceNumber: string | null;
  debitAmount: number;
  creditAmount: number;
  balance: number | null;
  description: string | null;
  correspondentName: string | null;
  /** Dòng nằm trong khoảng tính `computedClosing` */
  countsInClosing: boolean;
  changes: { field: string; from: string | null; to: string | null }[];
  suspectOf: {
    voucherCode: string;
    source: string;
    description: string | null;
  } | null;
}

export interface CashflowImportIssue {
  fileIndex: number;
  row: number;
  column?: string;
  message: string;
  severity: "error" | "warning";
}

export interface CashflowStatementGap {
  /** OPENING: không nối với số dư đầu kỳ. WITHIN_DAY: thiếu ngay trong một ngày. */
  kind: "OPENING" | "BETWEEN" | "WITHIN_DAY";
  fromDate: string;
  toDate: string;
  /** Thu − chi của phần thiếu; `null` khi không xác định được. */
  amount: number | null;
}

/** NO_BALANCE: sao kê không có số dư nên không dò được. */
export interface CashflowStatementGapReport {
  status: "COMPLETE" | "GAPS" | "NO_BALANCE";
  gaps: CashflowStatementGap[];
}

export interface CashflowImportPreview {
  files: { fileName: string; format: string; rowCount: number }[];
  rows: CashflowImportPreviewRow[];
  issues: CashflowImportIssue[];
  summary: {
    newCount: number;
    updateCount: number;
    duplicateCount: number;
    suspectCount: number;
    emptyCount: number;
    errorCount: number;
    newCredit: number;
    newDebit: number;
  };
  balanceCheck: {
    breaks: {
      fileIndex: number;
      row: number;
      expected: number;
      actual: number;
    }[];
    fileClosing: number | null;
    closingAt: string | null;
    computedClosing: number | null;
  };
  /** Khoảng còn thiếu nếu import file này, chưa tính dòng nghi trùng. */
  gapsAfter: CashflowStatementGapReport;
}

export interface CashflowImportBatch {
  id: string;
  sourceType: CashflowSourceType;
  createdCount: number;
  updatedCount: number;
  skippedCount: number;
  dateFrom: string | null;
  dateTo: string | null;
  createdAt: string;
  createdByName: string | null;
  rolledBackAt: string | null;
  rolledBackByName: string | null;
  files: { id: string; fileName: string }[];
}

/** Tài khoản NH hoặc sổ quỹ mà lần import thuộc về. */
export interface CashflowImportTarget {
  sourceType: CashflowSourceType;
  accountId: string;
}
