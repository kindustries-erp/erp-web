import type {
  JournalEntry,
  JournalEntrySibling,
  JournalStatus,
} from "./journalEntry";

type PairSource = Pick<JournalEntry, "status" | "siblings">;

const isLive = (status: JournalStatus) =>
  status === "PENDING" || status === "POSTED";

/** Bút toán cặp còn hiệu lực; bút toán đã từ chối hoặc đã hủy không còn cặp */
export const livePairOf = (
  entry: PairSource | undefined,
): JournalEntrySibling[] =>
  entry && isLive(entry.status)
    ? (entry.siblings ?? []).filter((sibling) => isLive(sibling.status))
    : [];

/** Số bút toán cặp được xử lý cùng khi thao tác trên bút toán này (cặp cùng trạng thái) */
export const pairFollowers = (entry: PairSource | undefined) =>
  livePairOf(entry).filter((sibling) => sibling.status === entry?.status);

/** Bút toán đang chờ mà cặp đã ghi sổ: không từ chối hay xóa riêng được */
export const isPairPosted = (entry: PairSource | undefined): boolean =>
  entry?.status === "PENDING" &&
  livePairOf(entry).some((sibling) => sibling.status === "POSTED");
