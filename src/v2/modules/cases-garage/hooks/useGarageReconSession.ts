import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { garageReconWebApi } from "../api/reconciliationGarageApi";
import type { GarageReconScope } from "../domain/caseReconciliation.type";
import type { GarageReconWebView } from "../domain/garageReconWeb.type";

/**
 * Mở phiên đối soát web theo kỳ hoặc một phiếu. Mở lại không tạo thêm phiên nên dùng như truy vấn đọc; không tự tải
 * lại khi quay về cửa sổ để không thay số liệu dưới tay người đang điền.
 */
export function useGarageReconSession(scope: GarageReconScope | null) {
  const client = useQueryClient();
  // Đứng ngoài `casesKeys`: làm mới dữ liệu phiếu không được mở lại phiên, sẽ tranh bản nháp với `reload`.
  const queryKey = ["v2-garage-reconciliation-web", scope];
  const query = useQuery({
    queryKey,
    queryFn: () => garageReconWebApi.open(scope!),
    enabled: scope !== null,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
  const show = (view: GarageReconWebView) =>
    client.setQueryData(queryKey, view);
  const refresh = useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) =>
      garageReconWebApi.refresh(id, version),
    onSuccess: show,
  });
  /** Sau khi ghi hoặc khi nháp đổi ở nơi khác: đọc bản đang có rồi lấy số liệu mới. */
  const reload = useMutation({
    mutationFn: async (id: string) => {
      const { version } = await garageReconWebApi.get(id);
      return garageReconWebApi.refresh(id, version);
    },
    onSuccess: show,
  });
  return { query, refresh, reload };
}
