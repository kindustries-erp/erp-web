import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { JournalEntry, JournalStatus } from "../../domain/journalEntry";
import { journalEntriesV2Api } from "../journalEntriesApi";
import { journalEntriesKeys } from "./journalEntriesKeys";

export function useJournalEntriesQuery(
  query: V2TableQuery,
  status: JournalStatus | undefined,
  onError?: (error: unknown) => void,
): V2ModuleListData<JournalEntry> {
  const result = useQuery({
    queryKey: journalEntriesKeys.list(query, status),
    queryFn: () => journalEntriesV2Api.list(query, status),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summaries: result.data?.summaries,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}
