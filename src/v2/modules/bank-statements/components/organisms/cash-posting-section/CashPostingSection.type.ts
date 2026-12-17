import type { JournalEntrySummary } from "../../../domain/rules/summarizeJournalEntry";
import type { CashDetailTranslate } from "../../molecules/cash-voucher-summary/CashVoucherSummary.type";

export interface CashPostingAccountOption {
  value: string;
  label: string;
}

/** Bút toán sổ cũ của giao dịch, do hook giữ */
export interface CashPostingDraft {
  /** `false` khi người dùng chọn gỡ bút toán đã ghi */
  keepEntry: boolean;
  isPosted: boolean;
  journalNo: string | null;
  summary: JournalEntrySummary | null;
}

export interface CashPostingSectionProps {
  posting: CashPostingDraft;
  editMode: boolean;
  accounts: CashPostingAccountOption[];
  onKeepEntryChange: (keep: boolean) => void;
  t: CashDetailTranslate;
}
