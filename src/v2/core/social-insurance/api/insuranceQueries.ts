import * as React from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useInsuranceText } from "../hooks/useInsuranceText";
import { insuranceApi } from "./insuranceApi";

const ALL = ["v2-social-insurance"] as const;

export const insuranceKeys = {
  all: ALL,
  overview: (period: string) => [...ALL, "overview", period] as const,
  sheet: (period: string, branchId: string) =>
    [...ALL, "sheet", period, branchId] as const,
};

const showError = (title: string, error: unknown) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title,
    description: extractV2ApiError(error, title),
  });

function useLoadError(error: unknown) {
  const s = useInsuranceText();
  React.useEffect(() => {
    if (error) showError(s("loadError"), error);
  }, [error, s]);
}

export function useInsuranceOverviewQuery(period: string) {
  const result = useQuery({
    queryKey: insuranceKeys.overview(period),
    queryFn: () => insuranceApi.overview(period),
    placeholderData: keepPreviousData,
    // Số đóng lấy từ bảng lương nên sửa lương xong mở lại phải thấy số mới
    refetchOnMount: "always",
  });
  useLoadError(result.error);
  return result;
}

export function useInsuranceSheetQuery(
  period: string,
  branchId: string | null,
) {
  const result = useQuery({
    queryKey: insuranceKeys.sheet(period, branchId ?? ""),
    queryFn: () => insuranceApi.sheet({ period, branchId: branchId! }),
    enabled: Boolean(branchId),
    refetchOnMount: "always",
  });
  useLoadError(result.error);
  return result;
}

/** Một thao tác ghi; `successKey` là `null` thì không báo thành công và không tải lại. */
export function useInsuranceAction<V, R = unknown>(
  run: (value: V) => Promise<R>,
  successKey: string | null,
  onDone?: (result: R, value: V) => void,
) {
  const s = useInsuranceText();
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async (result, value) => {
      if (successKey) {
        await client.invalidateQueries({ queryKey: ALL });
        useV2ToastStore
          .getState()
          .showToast({ variant: "success", title: s(`done.${successKey}`) });
      }
      onDone?.(result, value);
    },
    onError: (error) => showError(s("actionError"), error),
  });
}
