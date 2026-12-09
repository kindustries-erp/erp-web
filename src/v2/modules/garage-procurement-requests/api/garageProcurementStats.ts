import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import {
  V2ErpAction,
  type V2ErpResource,
  type V2StatsResponse,
} from "@/v2/shared/types";

export interface GarageProcurementRequestStats {
  total: number;
  byStatus: Record<string, number>;
  byOrderingStatus: Record<string, number>;
  awaitingMyApproval: number;
  estimatedTotal: number;
}

export interface GarageProcurementOrderStats {
  total: number;
  byStatus: Record<string, number>;
  byFulfillmentStatus: Record<string, number>;
  byPaymentStatus: Record<string, number>;
  totalAmount: number;
}

export const toRequestStats = ({
  total,
  groups,
  metrics,
}: V2StatsResponse): GarageProcurementRequestStats => ({
  total: total ?? 0,
  byStatus: groups.status ?? {},
  byOrderingStatus: groups.orderingStatus ?? {},
  awaitingMyApproval: metrics.awaitingMyApproval ?? 0,
  estimatedTotal: metrics.estimatedTotal ?? 0,
});

export const toOrderStats = ({
  total,
  groups,
  metrics,
}: V2StatsResponse): GarageProcurementOrderStats => ({
  total: total ?? 0,
  byStatus: groups.status ?? {},
  byFulfillmentStatus: groups.fulfillmentStatus ?? {},
  byPaymentStatus: groups.paymentStatus ?? {},
  totalAmount: metrics.totalAmount ?? 0,
});

/**
 * Số liệu chip tab. Khóa nằm dưới khóa gốc của danh sách nên tạo/duyệt/xóa là tự làm mới.
 * Đổi tab thì tải lại: thao tác ở tab này (vd lập đơn mua) làm đổi số liệu tab kia.
 * Thiếu quyền đọc thì không gọi API.
 */
export function useGarageProcurementStats<S>(
  path: string,
  queryKey: string,
  collection: V2ErpResource,
  activeTab: string,
  map: (stats: V2StatsResponse) => S,
): S | undefined {
  const canRead = useV2HasPermission({
    collection,
    action: V2ErpAction.READ,
  });
  return useQuery({
    queryKey: [queryKey, "stats", activeTab],
    staleTime: 0,
    placeholderData: keepPreviousData,
    queryFn: async () =>
      map((await v2HttpClient.get<V2StatsResponse>(`${path}/stats`)).data),
    enabled: canRead,
  }).data;
}
