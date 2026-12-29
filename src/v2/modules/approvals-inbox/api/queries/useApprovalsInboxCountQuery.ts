import { useQuery } from "@tanstack/react-query";
import { approvalsInboxApi } from "../approvalsInboxApi";
import { approvalsInboxKeys } from "./approvalsInboxKeys";

const REFRESH_MS = 60_000;

/** Số chứng từ chờ duyệt; tự làm mới mỗi phút và khi cửa sổ lấy lại focus. */
export const useApprovalsInboxCountQuery = (
  branchId?: string,
  enabled = true,
) =>
  useQuery({
    queryKey: approvalsInboxKeys.count(branchId),
    queryFn: () => approvalsInboxApi.count(branchId),
    enabled,
    staleTime: 15_000,
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
  });
