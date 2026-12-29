import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { ApprovalInboxListParams } from "../approvalsInbox.dto";
import { approvalsInboxApi } from "../approvalsInboxApi";
import { approvalsInboxKeys } from "./approvalsInboxKeys";

/** Danh sách chờ duyệt của một tab; quay lại cửa sổ thì tải lại để dòng đã duyệt biến mất. */
export function useApprovalsInboxQuery(
  params: ApprovalInboxListParams,
  onError?: (error: unknown) => void,
) {
  const result = useQuery({
    queryKey: approvalsInboxKeys.list(params),
    queryFn: () => approvalsInboxApi.list(params),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return result;
}
