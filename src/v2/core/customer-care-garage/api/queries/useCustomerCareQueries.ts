import * as React from "react";
import {
  keepPreviousData,
  useQuery,
  type QueryKey,
} from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { CareListResult } from "../customerCareApi";
import { customerCareApi } from "../customerCareApi";
import { customerCareKeys } from "../customerCareKeys";

/** Dữ liệu một tab bảng (nhật ký tin, đánh giá, cờ không nhận tin). */
export function useCareListQuery<T>(
  queryKey: QueryKey,
  fetcher: () => Promise<CareListResult<T>>,
  onError?: (error: unknown) => void,
): V2ModuleListData<T> {
  const result = useQuery({
    queryKey,
    queryFn: fetcher,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);
  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

export const useCareMessagesQuery = (
  query: V2TableQuery,
  onError?: (error: unknown) => void,
) =>
  useCareListQuery(
    customerCareKeys.messages(query),
    () => customerCareApi.listMessages(query),
    onError,
  );

export const useCareFeedbacksQuery = (
  query: V2TableQuery,
  onError?: (error: unknown) => void,
) =>
  useCareListQuery(
    customerCareKeys.feedbacks(query),
    () => customerCareApi.listFeedbacks(query),
    onError,
  );

export const useCareOptOutsQuery = (
  query: V2TableQuery,
  includeRevoked: boolean,
  onError?: (error: unknown) => void,
) =>
  useCareListQuery(
    customerCareKeys.optOuts(query, includeRevoked),
    () => customerCareApi.listOptOuts(query, includeRevoked),
    onError,
  );

export const useCareSettingsQuery = () =>
  useQuery({
    queryKey: customerCareKeys.settings(),
    queryFn: customerCareApi.listSettings,
  });

/** Trạng thái kết nối Zalo; làm mới mỗi phút để thấy token hỏng sớm. */
export const useZaloConnectionQuery = () =>
  useQuery({
    queryKey: customerCareKeys.connection(),
    queryFn: customerCareApi.connection,
    refetchInterval: 60_000,
  });

export const useCareRecipientsQuery = (enabled: boolean) =>
  useQuery({
    queryKey: customerCareKeys.recipients(),
    queryFn: customerCareApi.notifyRecipients,
    enabled,
    staleTime: 5 * 60_000,
  });

export const useCareReportQuery = (month: string) =>
  useQuery({
    queryKey: customerCareKeys.report(month),
    queryFn: () => customerCareApi.monthlyReport(month),
    placeholderData: keepPreviousData,
  });
