import * as React from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { fixedAssetsApi } from "./fixedAssetsApi";

const ALL = ["v2-fixed-assets-finance"] as const;
const LOOKUP_STALE_MS = 5 * 60_000;

export const fixedAssetsKeys = {
  all: ALL,
  list: (name: string, query: V2TableQuery) => [...ALL, name, query] as const,
  asset: (id: string) => [...ALL, "asset", id] as const,
  run: (period: string) => [...ALL, "run", period] as const,
  report: (from: string, to: string) => [...ALL, "report", from, to] as const,
  counts: () => [...ALL, "counts"] as const,
  count: (id: string) => [...ALL, "count", id] as const,
  categories: () => [...ALL, "categories"] as const,
  stats: () => [...ALL, "stats"] as const,
};

/** Báo lỗi tải một lần cho mỗi lỗi. */
export function useAssetLoadError(error: unknown) {
  const { t } = useV2Translation();
  React.useEffect(() => {
    if (!error) return;
    const title = t("v2.fixedAssets.loadError", "Không tải được dữ liệu");
    useV2ToastStore.getState().showToast({
      variant: "destructive",
      title,
      description: extractV2ApiError(error, title),
    });
  }, [error, t]);
}

function useListData<T>(
  result: UseQueryResult<
    Pick<V2ModuleListData<T>, "items" | "total" | "summaries">
  >,
): V2ModuleListData<T> {
  useAssetLoadError(result.error);
  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summaries: result.data?.summaries,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

export const useAssetsQuery = (query: V2TableQuery) =>
  useListData(
    useQuery({
      queryKey: fixedAssetsKeys.list("assets", query),
      queryFn: () => fixedAssetsApi.assets(query),
      placeholderData: keepPreviousData,
    }),
  );

export const useAssetMovementsQuery = (query: V2TableQuery) =>
  useListData(
    useQuery({
      queryKey: fixedAssetsKeys.list("movements", query),
      queryFn: () => fixedAssetsApi.movements(query),
      placeholderData: keepPreviousData,
    }),
  );

export const useAssetCountsQuery = () =>
  useListData(
    useQuery({
      queryKey: fixedAssetsKeys.counts(),
      queryFn: async () => {
        const items = await fixedAssetsApi.counts();
        return { items, total: items.length };
      },
    }),
  );

export const useAssetCategoriesQuery = () =>
  useQuery({
    queryKey: fixedAssetsKeys.categories(),
    queryFn: fixedAssetsApi.categories,
    staleTime: LOOKUP_STALE_MS,
  });

export const useAssetStatsQuery = () =>
  useQuery({
    queryKey: fixedAssetsKeys.stats(),
    queryFn: fixedAssetsApi.stats,
  }).data;

export const useAssetQuery = (id: string | null) =>
  useQuery({
    queryKey: fixedAssetsKeys.asset(id ?? ""),
    queryFn: () => fixedAssetsApi.asset(id!),
    enabled: Boolean(id),
    retry: false,
  });

export const useAssetRunQuery = (period: string) =>
  useQuery({
    queryKey: fixedAssetsKeys.run(period),
    queryFn: () => fixedAssetsApi.run(period),
  });

export const useAssetReportQuery = (from: string, to: string) =>
  useQuery({
    queryKey: fixedAssetsKeys.report(from, to),
    queryFn: () => fixedAssetsApi.report(from, to),
    enabled: from <= to,
  });

export const useAssetCountQuery = (id: string | null) =>
  useQuery({
    queryKey: fixedAssetsKeys.count(id ?? ""),
    queryFn: () => fixedAssetsApi.count(id!),
    enabled: Boolean(id),
  });

/** `everyBranch`: đủ chi nhánh dù trang đang khóa một chi nhánh (nơi nhận, nơi chịu chi phí). */
export const useAssetBranchesQuery = (everyBranch = false) =>
  useQuery({
    queryKey: [...ALL, "branches", everyBranch],
    queryFn: async () =>
      everyBranch
        ? (await v2BranchOptionsApi.listBranchScopeOptions()).map((b) => ({
            value: b.id,
            label: `${b.code} — ${b.name}`,
          }))
        : v2BranchOptionsApi.listBranchOptions(),
    staleTime: LOOKUP_STALE_MS,
  });

/** Một thao tác ghi: báo kết quả rồi làm mới mọi số liệu tài sản. */
export function useAssetAction<V, R = unknown>(
  run: (value: V) => Promise<R>,
  successKey: string,
  onDone?: (result: R, value: V) => void,
) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async (result, value) => {
      await client.invalidateQueries({ queryKey: ALL });
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t(`v2.fixedAssets.done.${successKey}`),
      });
      onDone?.(result, value);
    },
    onError: (error) => {
      const title = t("v2.fixedAssets.actionError", "Không thực hiện được");
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title,
        description: extractV2ApiError(error, title),
      });
    },
  });
}
