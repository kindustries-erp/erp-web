import type { JournalEntry } from "../../../domain/journalEntry";
import { livePairOf } from "../../../domain/journalPair";

/** Những điều kế toán cần biết trước khi xử lý bút toán, hiện ngay dưới thông tin chung */
export const journalNotices = (
  entry: JournalEntry | undefined,
  t: (key: string, fallback?: string) => string,
): string[] => {
  if (!entry) return [];
  const notices = entry.warnings.map((code) =>
    t(`v2.journalEntries.warnings.${code}`, code),
  );
  if (entry.isStale)
    notices.push(
      t(
        "v2.journalEntries.staleNotice",
        "Chứng từ nguồn đã đổi so với lúc dựng bút toán",
      ),
    );
  if (livePairOf(entry).some((sibling) => sibling.status !== entry.status))
    notices.push(
      t(
        "v2.journalEntries.pair.mismatch",
        "Bút toán ở sổ còn lại chưa cùng trạng thái, số liệu hai sổ chưa khớp nhau",
      ),
    );
  if (entry.statusReason) notices.push(entry.statusReason);
  return notices;
};
