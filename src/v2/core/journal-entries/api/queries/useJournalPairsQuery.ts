import { useQueries } from "@tanstack/react-query";
import type { JournalEntry } from "../../domain/journalEntry";
import { journalEntriesV2Api } from "../journalEntriesApi";
import { journalEntriesKeys } from "./journalEntriesKeys";

/** Chọn nhiều hơn số này thì không tải từng bút toán để đếm cặp, chỉ nhắc chung */
export const PAIR_LOOKUP_LIMIT = 30;

/** Chi tiết các bút toán sắp xử lý, để hộp xác nhận nói rõ bút toán cặp nào đi kèm */
export function useJournalPairsQuery(ids: string[]) {
  const skipped = ids.length > PAIR_LOOKUP_LIMIT;
  const results = useQueries({
    queries: (skipped ? [] : ids).map((id) => ({
      queryKey: journalEntriesKeys.detail(id),
      queryFn: () => journalEntriesV2Api.get(id),
      staleTime: 10_000,
    })),
  });
  return {
    skipped,
    loading: results.some((result) => result.isLoading),
    entries: results.flatMap((result): JournalEntry[] =>
      result.data ? [result.data] : [],
    ),
  };
}
