import type { V2TableQuery } from "@/v2/shared/types/v2-table";

export const journalEntriesKeys = {
  all: ["v2-journal-entries"] as const,
  list: (query: V2TableQuery, status?: string) =>
    [...journalEntriesKeys.all, "list", status ?? "ALL", query] as const,
  detail: (id: string) => [...journalEntriesKeys.all, "detail", id] as const,
};
