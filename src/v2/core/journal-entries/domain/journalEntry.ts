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
  "STOCK_TRANSFER",
  "RECEIPT_NO_INVOICE",
  "SERVICE_CASE",
  "PURCHASE_ACCEPTANCE",
  "GARAGE_PAYMENT",
  "ASSET_RECEIPT",
  "ASSET_DEPRECIATION",
  "ASSET_MOVEMENT",
  "PAYROLL_RUN",
  "MANUAL",
] as const;
export type JournalSourceType = (typeof JOURNAL_SOURCE_TYPES)[number];

/** Sổ của bút toán theo cờ hóa đơn: "1" có hóa đơn, "0" không hóa đơn. */
export const JOURNAL_BOOKS = ["1", "0"] as const;

/** Tên sổ của bút toán; cờ khác 0 và 1 thì là "Chưa rõ sổ". */
export const journalBookLabel = (
  t: (key: string, fallback?: string) => string,
  invoiceFlag: number | null | undefined,
): string =>
  invoiceFlag === 1
    ? t("v2.journalEntries.books.1", "Có hóa đơn")
    : invoiceFlag === 0
      ? t("v2.journalEntries.books.0", "Không hóa đơn")
      : t("v2.journalEntries.books.unknown", "Chưa rõ sổ");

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
  | "BRANCH_MISMATCH"
  | "OFFSET_SUPPLIER_MISMATCH"
  | "OFFSET_BELOW_RECEIPT"
  | "OFFSET_ISSUED"
  | "OFFSET_RECEIPT_PAID"
  | "ACCRUAL_PRICE_DIFF"
  | "ASSET_PRICE_DIFF";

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

/** Bút toán cùng chứng từ ở sổ còn lại (chứng từ nằm ở hai sổ thì có hai bút toán cặp). */
export interface JournalEntrySibling {
  id: string;
  entryNo: string | null;
  status: JournalStatus;
  invoiceFlag: number | null;
  totalAmount: number;
  /** Dòng của bút toán cặp, API chi tiết trả về để vẽ sơ đồ sổ còn lại */
  lines?: JournalEntryLine[];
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
  /** Sổ của bút toán: 1 có hóa đơn, 0 không hóa đơn, null khi chưa rõ */
  invoiceFlag?: number | null;
  branchIds: string[];
  warnings: JournalWarning[];
  statusReason: string | null;
  approvedAt: string | null;
  lines?: JournalEntryLine[];
  siblings?: JournalEntrySibling[];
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
