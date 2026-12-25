import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { JournalEntry } from "../domain/journalEntry";
import { pairFollowers } from "../domain/journalPair";

type Translate = (key: string, fallback?: string) => string;
export type JournalPairAction = "approve" | "reject" | "cancel" | "remove";

const RESULTS: Record<JournalPairAction, string> = {
  approve: "Cả hai sẽ cùng ghi sổ.",
  reject: "Cả hai sẽ cùng bị từ chối.",
  cancel: "Cả hai sẽ cùng bị hủy.",
  remove: "Cả hai sẽ bị xóa, có thể tạo lại từ chứng từ gốc.",
};

/** Câu nói rõ chứng từ có hai bút toán và cả hai được xử lý cùng lúc; rỗng khi không có cặp đi kèm */
export const journalPairMessage = (
  t: Translate,
  action: JournalPairAction,
  entry: JournalEntry | undefined,
): string => {
  if (!entry || !pairFollowers(entry).length) return "";
  const lead = t(
    "v2.journalEntries.pair.lead",
    "Chứng từ {{ref}} có hai bút toán, bút toán đang chọn {{amount}} đ.",
  )
    .replace("{{ref}}", entry.reference ?? "")
    .replace("{{amount}}", formatNumber(entry.totalAmount))
    .replace("  ", " ");
  return `${lead} ${t(`v2.journalEntries.pair.result.${action}`, RESULTS[action])}`;
};

/** Nội dung hộp duyệt: một bút toán có cặp thì nêu chứng từ, nhiều bút toán thì đếm số đi kèm */
export const journalApproveMessage = (
  t: Translate,
  ids: string[],
  entries: JournalEntry[],
  skipped: boolean,
): string => {
  const single =
    ids.length === 1 ? journalPairMessage(t, "approve", entries[0]) : "";
  if (single) return single;
  const base = `${t("v2.journalEntries.approve.message", "Ghi sổ số bút toán đã chọn:")} ${ids.length}.`;
  if (skipped)
    return `${base} ${t("v2.journalEntries.pair.bulkUnknown", "Bút toán cặp cùng chứng từ cũng được ghi sổ.")}`;
  const chosen = new Set(ids);
  const extra = new Set(
    entries
      .flatMap(pairFollowers)
      .map((sibling) => sibling.id)
      .filter((id) => !chosen.has(id)),
  ).size;
  return extra
    ? `${base} ${t("v2.journalEntries.pair.bulk", "Kèm {{count}} bút toán cặp cùng chứng từ.").replace("{{count}}", String(extra))}`
    : base;
};
