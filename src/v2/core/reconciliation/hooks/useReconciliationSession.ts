import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/** Các lệnh của phiên web do module nối với API. */
export interface ReconciliationSessionApi<Scope, View> {
  open: (scope: Scope) => Promise<View>;
  get: (id: string) => Promise<View>;
  refresh: (id: string, version: number) => Promise<View>;
}

/**
 * Mở phiên đối soát web. Mở lại không tạo thêm phiên nên dùng như truy vấn đọc; không tự tải lại khi quay về cửa sổ để
 * không thay số liệu dưới tay người đang điền. `name` đứng ngoài khóa danh sách của module: làm mới danh sách không
 * được mở lại phiên, sẽ tranh bản nháp với `reload`.
 */
export function useReconciliationSession<
  Scope,
  View extends { id: string; version: number },
>(
  name: string,
  scope: Scope | null,
  api: ReconciliationSessionApi<Scope, View>,
) {
  const client = useQueryClient();
  const queryKey = [name, scope];
  const query = useQuery({
    queryKey,
    queryFn: () => api.open(scope!),
    enabled: scope !== null,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
  const show = (view: View) => client.setQueryData(queryKey, view);
  const refresh = useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) =>
      api.refresh(id, version),
    onSuccess: show,
  });
  /** Sau khi ghi hoặc khi nháp đổi ở nơi khác: đọc bản đang có rồi lấy số liệu mới. */
  const reload = useMutation({
    mutationFn: async (id: string) => {
      const { version } = await api.get(id);
      return api.refresh(id, version);
    },
    onSuccess: show,
  });
  return { query, refresh, reload };
}
