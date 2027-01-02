import * as React from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useAttendanceText } from "../hooks/useAttendanceText";
import { attendanceApi } from "./attendanceApi";

const ALL = ["v2-attendance-management"] as const;

export const attendanceKeys = {
  all: ALL,
  overview: (period: string) => [...ALL, "overview", period] as const,
  grid: (period: string, branchId: string) =>
    [...ALL, "grid", period, branchId] as const,
};

const showError = (title: string, error: unknown) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title,
    description: extractV2ApiError(error, title),
  });

/** Báo lỗi tải một lần cho mỗi lỗi. */
function useLoadError(error: unknown) {
  const a = useAttendanceText();
  React.useEffect(() => {
    if (error) showError(a("loadError"), error);
  }, [error, a]);
}

export function useAttendanceOverviewQuery(period: string) {
  const result = useQuery({
    queryKey: attendanceKeys.overview(period),
    queryFn: () => attendanceApi.overview(period),
    placeholderData: keepPreviousData,
  });
  useLoadError(result.error);
  return result;
}

export function useAttendanceGridQuery(
  period: string,
  branchId: string | null,
) {
  const result = useQuery({
    queryKey: attendanceKeys.grid(period, branchId ?? ""),
    queryFn: () => attendanceApi.grid({ period, branchId: branchId! }),
    enabled: Boolean(branchId),
  });
  useLoadError(result.error);
  return result;
}

/**
 * Một thao tác ghi. `successKey` là `null` thì không báo thành công (sửa từng ô: số liệu đổi ngay trên lưới).
 * Lỗi cũng tải lại, vì thường do người khác vừa chốt hoặc vừa sửa bảng này.
 */
export function useAttendanceAction<V, R = unknown>(
  run: (value: V) => Promise<R>,
  successKey: string | null,
  onDone?: (result: R, value: V) => void,
) {
  const a = useAttendanceText();
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async (result, value) => {
      await client.invalidateQueries({ queryKey: ALL });
      if (successKey)
        useV2ToastStore
          .getState()
          .showToast({ variant: "success", title: a(`done.${successKey}`) });
      onDone?.(result, value);
    },
    onError: (error) => {
      void client.invalidateQueries({ queryKey: ALL });
      showError(a("actionError"), error);
    },
  });
}
