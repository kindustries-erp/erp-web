import * as React from "react";
import { keepPreviousData, useQueries, useQuery } from "@tanstack/react-query";
import {
  createVehicleReceptionKeys,
  type ReceptionListItem,
  type ReceptionPhoto,
  type ReceptionStatus,
} from "@/v2/core/vehicle-receptions";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { vehicleCheckTemplatesGarageApi as templatesApi } from "../vehicleCheckTemplatesGarageApi";
import { vehicleReceptionsGarageApi as api } from "../vehicleReceptionsGarageApi";

export const receptionKeys = createVehicleReceptionKeys([
  "v2",
  "vehicle-receptions-garage",
]);

export function useReceptionListQuery(
  query: V2TableQuery,
  status: ReceptionStatus | undefined,
  onError?: (error: unknown) => void,
): V2ModuleListData<ReceptionListItem> {
  const result = useQuery({
    queryKey: receptionKeys.list({ query, status }),
    queryFn: () => api.list(query, status),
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

export const useReceptionDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: receptionKeys.detail(id ?? ""),
    queryFn: () => api.get(id as string),
    enabled: !!id,
  });

/** Cây cấu hình; `includeInactive` cho màn Setting. */
export const useCheckTemplatesQuery = (includeInactive = false) =>
  useQuery({
    queryKey: [...receptionKeys.templates(), includeInactive],
    queryFn: () => templatesApi.tree(includeInactive),
    staleTime: 5 * 60_000,
  });

/**
 * photoId → object URL. Ảnh tải qua API (có JWT) và giữ trong cache react-query;
 * URL được thu hồi khi danh sách ảnh đổi hoặc component gỡ.
 */
export function useReceptionPhotoSrcs(
  receptionId: string | null,
  photos: ReceptionPhoto[],
): Record<string, string | undefined> {
  const results = useQueries({
    queries: photos.map((p) => ({
      queryKey: receptionKeys.photo(receptionId ?? "", p.id),
      queryFn: () => api.photoBlob(receptionId as string, p.id),
      enabled: !!receptionId,
      staleTime: Infinity,
      gcTime: 10 * 60_000,
    })),
  });
  const blobs = results.map((r) => r.data);
  const key = photos.map((p, i) => `${p.id}:${blobs[i] ? 1 : 0}`).join(",");

  const srcs = React.useMemo(() => {
    const map: Record<string, string | undefined> = {};
    photos.forEach((p, i) => {
      const blob = blobs[i];
      if (blob) map[p.id] = URL.createObjectURL(blob);
    });
    return map;
  }, [key]);

  React.useEffect(
    () => () => Object.values(srcs).forEach((u) => u && URL.revokeObjectURL(u)),
    [srcs],
  );
  return srcs;
}
