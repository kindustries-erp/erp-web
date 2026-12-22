import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CaseSyncState,
  StartCaseSyncPayload,
} from "../../domain/caseQuery.type";
import { caseSyncApi } from "../caseSyncApi";
import { invalidateCaseData } from "./invalidateCaseData";

export const caseSyncStatusKey = ["cases-garage-sync", "status"] as const;
const POLL_MS = 2000;

/**
 * Lượt đồng bộ mọi chi nhánh: hỏi lại mỗi 2 giây khi đang chạy; chạy xong thì tải lại dữ liệu
 * phiếu và báo `onFinished` một lần.
 *
 * KGara đã ngừng (2026-12-20, KINDU-5634); từ KINDU-5733 dùng lại cho tab Phiếu dịch vụ OJ (chỉ TK2).
 */
export function useCaseBulkSync(options: {
  enabled: boolean;
  onFinished?: (state: CaseSyncState) => void;
  onStartError?: (error: unknown) => void;
}) {
  const client = useQueryClient();
  const status = useQuery({
    queryKey: caseSyncStatusKey,
    queryFn: caseSyncApi.status,
    enabled: options.enabled,
    refetchInterval: (query) =>
      query.state.data?.status === "running" ? POLL_MS : false,
  });
  const start = useMutation({
    mutationFn: (payload: StartCaseSyncPayload) =>
      caseSyncApi.startAll(payload),
    onSuccess: (state) => client.setQueryData(caseSyncStatusKey, state),
    // Lỗi 409: đang có lượt khác, đọc lại trạng thái để hiện tiến độ của lượt đó.
    onError: (error) => {
      options.onStartError?.(error);
      void client.invalidateQueries({ queryKey: caseSyncStatusKey });
    },
  });

  const onFinished = React.useRef(options.onFinished);
  onFinished.current = options.onFinished;
  const previous = React.useRef(status.data?.status);
  React.useEffect(() => {
    const wasRunning = previous.current === "running";
    previous.current = status.data?.status;
    if (!wasRunning || !status.data || status.data.status === "running") return;
    void invalidateCaseData(client);
    onFinished.current?.(status.data);
  }, [status.data, client]);

  return {
    state: status.data,
    statusError: status.error,
    starting: start.isPending,
    running: status.data?.status === "running",
    start: start.mutate,
  };
}
