import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import type { PostingRuleCoverageItem } from "../../domain/ruleLookup";
import { postingRulesV2Api } from "../postingRulesApi";
import { postingRulesKeys } from "./postingRulesKeys";

export function usePostingRuleCoverageQuery(
  onError?: (error: unknown) => void,
): V2ModuleListData<PostingRuleCoverageItem> {
  const result = useQuery({
    queryKey: postingRulesKeys.coverage(),
    queryFn: postingRulesV2Api.coverage,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data ?? [],
    total: result.data?.length ?? 0,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}
