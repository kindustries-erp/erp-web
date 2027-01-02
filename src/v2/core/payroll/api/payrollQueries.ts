import * as React from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { usePayrollText } from "../hooks/usePayrollText";
import { payrollApi, type SummaryQuery } from "./payrollApi";

const ALL = ["v2-payroll-finance"] as const;

export const payrollKeys = {
  all: ALL,
  overview: (period: string) => [...ALL, "overview", period] as const,
  summary: (query: SummaryQuery) => [...ALL, "summary", query] as const,
  sheet: (period: string, branchId: string) =>
    [...ALL, "sheet", period, branchId] as const,
  profiles: (period: string, branchId: string) =>
    [...ALL, "profiles", period, branchId] as const,
  history: (employeeId: string) => [...ALL, "history", employeeId] as const,
  settings: () => [...ALL, "settings"] as const,
};

const showError = (title: string, error: unknown) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title,
    description: extractV2ApiError(error, title),
  });

/** Báo lỗi tải một lần cho mỗi lỗi. */
export function usePayrollLoadError(error: unknown) {
  const p = usePayrollText();
  React.useEffect(() => {
    if (error) showError(p("loadError"), error);
  }, [error, p]);
}

export function usePayrollOverviewQuery(period: string) {
  const result = useQuery({
    queryKey: payrollKeys.overview(period),
    queryFn: () => payrollApi.overview(period),
    placeholderData: keepPreviousData,
    // Bảng nháp tính từ công và hồ sơ, sửa ở trang khác thì mở lại phải thấy số mới
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollSummaryQuery(query: SummaryQuery) {
  const result = useQuery({
    queryKey: payrollKeys.summary(query),
    queryFn: () => payrollApi.summary(query),
    placeholderData: keepPreviousData,
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollSheetQuery(period: string, branchId: string | null) {
  const result = useQuery({
    queryKey: payrollKeys.sheet(period, branchId ?? ""),
    queryFn: () => payrollApi.sheet({ period, branchId: branchId! }),
    enabled: Boolean(branchId),
    refetchOnMount: "always",
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollProfilesQuery(
  period: string,
  branchId: string | null,
) {
  const result = useQuery({
    queryKey: payrollKeys.profiles(period, branchId ?? ""),
    queryFn: () => payrollApi.profiles({ period, branchId: branchId! }),
    enabled: Boolean(branchId),
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollHistoryQuery(employeeId: string) {
  const result = useQuery({
    queryKey: payrollKeys.history(employeeId),
    queryFn: () => payrollApi.history(employeeId),
  });
  usePayrollLoadError(result.error);
  return result;
}

export function usePayrollSettingsQuery() {
  const result = useQuery({
    queryKey: payrollKeys.settings(),
    queryFn: payrollApi.settings,
  });
  usePayrollLoadError(result.error);
  return result;
}

/** Một thao tác ghi. `successKey` là `null` thì không báo thành công. Lỗi cũng tải lại số liệu. */
export function usePayrollAction<V, R = unknown>(
  run: (value: V) => Promise<R>,
  successKey: string | null,
  onDone?: (result: R, value: V) => void,
) {
  const p = usePayrollText();
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async (result, value) => {
      if (successKey) {
        await client.invalidateQueries({ queryKey: ALL });
        useV2ToastStore
          .getState()
          .showToast({ variant: "success", title: p(`done.${successKey}`) });
      }
      onDone?.(result, value);
    },
    onError: (error) => {
      void client.invalidateQueries({ queryKey: ALL });
      showError(p("actionError"), error);
    },
  });
}
