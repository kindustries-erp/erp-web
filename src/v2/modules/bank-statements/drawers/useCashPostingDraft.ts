import * as React from "react";
import type { CashTransactionDto } from "../api/dtos/cashTransaction.dto";
import type { CashPostingDraft } from "../components/organisms/cash-posting-section/CashPostingSection.type";
import { summarizeJournalEntry } from "../domain/rules/summarizeJournalEntry";

/** Sổ cũ không nhận bút toán mới: chỉ còn giữ hoặc gỡ bút toán đã ghi */
export type PostingRequest = { mode: "UNPOST" } | { mode: "SKIP" };

/** `true` = đang giữ bút toán đã ghi trên sổ cũ */
export const isKeepingEntry = (tx: CashTransactionDto) =>
  tx.postingStatus === "POSTED";

export function buildPostingRequest(
  keepEntry: boolean,
  isPosted: boolean,
): PostingRequest {
  return { mode: isPosted && !keepEntry ? "UNPOST" : "SKIP" };
}

export function useCashPostingDraft() {
  const [keepEntry, setKeepEntry] = React.useState(false);
  const [initial, setInitial] = React.useState(false);

  const hydrate = React.useCallback((tx: CashTransactionDto) => {
    setKeepEntry(isKeepingEntry(tx));
    setInitial(isKeepingEntry(tx));
  }, []);

  return {
    keepEntry,
    dirty: keepEntry !== initial,
    hydrate,
    setKeepEntry,
    /** Đặt lại theo giao dịch đã lưu (dùng khi hủy sửa) */
    reset: hydrate,
    buildRequest: (isPosted: boolean) =>
      buildPostingRequest(keepEntry, isPosted),
  };
}

/** Trạng thái hiển thị của tab hạch toán từ giao dịch đã tải */
export const postingViewOf = (
  tx: CashTransactionDto | undefined,
  keepEntry: boolean,
): CashPostingDraft => {
  const isPosted = tx?.postingStatus === "POSTED";
  return {
    keepEntry,
    isPosted,
    journalNo: tx?.journalEntryId ?? null,
    summary: isPosted ? summarizeJournalEntry(tx?.lines ?? []) : null,
  };
};
