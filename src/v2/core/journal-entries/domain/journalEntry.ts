import type { PostingLineValue } from "@/v2/shared/components/organisms/v2-posting-lines-editor";

export const JOURNAL_STATUSES = [
  "PENDING",
  "POSTED",
  "REJECTED",
  "CANCELLED",
] as const;
export type JournalStatus = (typeof JOURNAL_STATUSES)[number];

export const JOURNAL_SOURCE_TYPES = [
  "INVOICE",
  "BANK",
  "CASH",
  "STOCK_ISSUE",
  "GOODS_RECEIPT",
  "STOCK_RECEIPT",
  "STOCK_ADJUSTMENT",
  "SERVICE_CASE",
  "PURCHASE_ACCEPTANCE",
  "GARAGE_PAYMENT",
  "MANUAL",
] as const;
export type JournalSourceType = (typeof JOURNAL_SOURCE_TYPES)[number];

export const JOURNAL_ORIGINS = ["AUTO", "MANUAL"] as const;
export type JournalOrigin = (typeof JOURNAL_ORIGINS)[number];

export const SYNC_SOURCES = ["INVOICE", "CASHFLOW", "STOCK"] as const;
export type SyncSource = (typeof SYNC_SOURCES)[number];

export type JournalWarning =
  | "NO_RULE"
  | "FALLBACK_RULE"
  | "TEMP_ACCOUNT"
  | "CHILD_ACCOUNT_MISSING"
  | "ITEM_ACCOUNT_MISSING"
  | "PARENT_ACCOUNT"
  | "BRANCH_MISMATCH";

export interface JournalEntryLine {
  id: string;
  accountId: string;
  accountCode: string | null;
  accountName: string | null;
  branchId: string | null;
  /** 1 có hóa đơn, 0 không hóa đơn; null khi dòng không mang chiều hóa đơn */
  invoiceFlag?: number | null;
  debit: number;
  credit: number;
  description: string | null;
}

export interface JournalEntry {
  id: string;
  entryNo: string | null;
  sourceType: JournalSourceType;
  sourceId: string | null;
  status: JournalStatus;
  origin: JournalOrigin;
  manuallyEdited: boolean;
  isStale: boolean;
  entryDate: string;
  documentDate: string | null;
  description: string | null;
  subjectName: string | null;
  reference: string | null;
  totalAmount: number;
  branchIds: string[];
  warnings: JournalWarning[];
  statusReason: string | null;
  approvedAt: string | null;
  lines?: JournalEntryLine[];
}

export interface JournalEntryFormValue {
  entryDate: string;
  description: string;
  lines: PostingLineValue[];
}

export interface SyncResult {
  created: number;
  updated: number;
  unchanged: number;
  stale: number;
  skippedRejected: number;
  missingRules: number;
}

export interface ApproveResult {
  id: string;
  ok: boolean;
  /** Số chứng từ được cấp; null khi không duyệt được, lý do nằm trong `issues`. */
  entryNo: string | null;
}

/** Mã lỗi duyệt được phép bỏ qua bằng `acceptStale`. */
export const SOURCE_CHANGED_ISSUE = "SOURCE_CHANGED";

export type JournalFormError = "lines" | "account" | "side" | "balance";

export const emptyJournalForm = (): JournalEntryFormValue => ({
  entryDate: "",
  description: "",
  lines: [],
});

export const toJournalForm = (entry: JournalEntry): JournalEntryFormValue => ({
  entryDate: entry.entryDate,
  description: entry.description ?? "",
  lines: (entry.lines ?? []).map((line) => ({
    id: line.id,
    accountId: line.accountId,
    debit: line.debit,
    credit: line.credit,
    description: line.description ?? "",
  })),
});

/** Editor không sửa chi nhánh và cờ hóa đơn, nên giữ lại theo id dòng gốc */
export const toJournalPayload = (
  form: JournalEntryFormValue,
  original: JournalEntry,
) => {
  const origin = new Map((original.lines ?? []).map((line) => [line.id, line]));
  return {
    entryDate: form.entryDate,
    description: form.description.trim(),
    lines: form.lines.map((line) => ({
      accountId: line.accountId,
      debit: line.debit || 0,
      credit: line.credit || 0,
      description: line.description.trim() || undefined,
      branchId: origin.get(line.id)?.branchId ?? null,
      invoiceFlag: origin.get(line.id)?.invoiceFlag ?? null,
    })),
  };
};

export const validateJournalForm = (
  form: JournalEntryFormValue,
): JournalFormError | null => {
  if (form.lines.length < 2) return "lines";
  if (form.lines.some((line) => !line.accountId)) return "account";
  if (form.lines.some((l) => l.debit > 0 === l.credit > 0)) return "side";
  const cents = form.lines.reduce(
    (sum, l) => sum + Math.round((l.debit - l.credit) * 100),
    0,
  );
  return cents === 0 ? null : "balance";
};

export const isJournalFormDirty = (
  form: JournalEntryFormValue,
  initial: JournalEntryFormValue,
) => JSON.stringify(form) !== JSON.stringify(initial);

/** `yyyy-MM-dd` thành `dd/MM/yyyy` */
export const formatJournalDate = (value: string | null) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";
