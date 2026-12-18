import { useEffect, useRef } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  EINVOICE_SYNC_STREAM_PATH,
  einvoiceSyncFinanceApi as api,
} from "../api/einvoiceSyncFinanceApi";
import { invalidateInvoiceLists } from "../api/mutations/invalidateInvoiceLists";
import { finishedRunIds } from "./invoiceSyncRuns.helper";
import {
  loadRunHistory,
  refreshRun,
  SYNC_RUNS_RUNNING_QUERY_KEY,
} from "./invoiceSyncRuns.loader";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";

const RETRY_MS = 3000;
const store = () => useInvoiceSyncRunsStore.getState();

/**
 * Gắn ở trang hóa đơn: mở SSE `runs/stream` suốt lúc trang mở, nạp các lượt đang chạy
 * (kể cả cron, tab khác) kèm log cũ, và làm mới bảng khi một lượt kết thúc,
 * kể cả khi drawer đang đóng.
 */
export function useInvoiceSyncRunsTracker(enabled = true) {
  const token = useAuthStore((s) => s.accessToken);
  const queryClient = useQueryClient();
  const active = enabled && Boolean(token);
  // Giữ qua các lần effect chạy lại (đổi token): kết nối mới sau lần mở đầu luôn tải bù.
  const openedRef = useRef(false);

  const running = useQuery({
    queryKey: SYNC_RUNS_RUNNING_QUERY_KEY,
    queryFn: () => api.listRuns({ status: "running", pageSize: 50 }),
    enabled: active,
    refetchOnWindowFocus: true,
  });

  // Lượt đang chạy trên server: ghép thông tin, nạp log còn thiếu.
  // Lượt trang tưởng còn chạy mà server không còn: đọc lại trạng thái cuối.
  useEffect(() => {
    if (!running.data) return;
    const ids = new Set(running.data.items.map((r) => r.id));
    for (const dto of running.data.items) {
      const known = store().runs[dto.id];
      store().seed(dto);
      if (!known?.historyLoaded || dto.lastSeq > known.lastSeq)
        void loadRunHistory(queryClient, dto.id);
    }
    for (const run of Object.values(store().runs)) {
      if (run.status === "running" && !ids.has(run.runId))
        void refreshRun(queryClient, run.runId);
    }
  }, [running.data, queryClient]);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const refetchRunning = () =>
      void queryClient.invalidateQueries({
        queryKey: SYNC_RUNS_RUNNING_QUERY_KEY,
      });
    void fetchEventSource(`${V2_API_BASE_URL}${EINVOICE_SYNC_STREAM_PATH}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
      openWhenHidden: true,
      async onopen(res) {
        if (!res.ok) throw new Error(`SSE đồng bộ hóa đơn: ${res.status}`);
        store().setConnected(true);
        // Kết nối lại (mất mạng hay đổi token): bù các dòng đã lỡ trong lúc mất kết nối.
        if (openedRef.current) refetchRunning();
        openedRef.current = true;
      },
      onmessage(ev) {
        if (!ev.data) return;
        let event: InvoiceSyncEventDto;
        try {
          event = JSON.parse(ev.data) as InvoiceSyncEventDto;
        } catch {
          return; // keep-alive
        }
        if (!event.runId) return;
        const known = store().runs[event.runId];
        store().applyEvent(event);
        if (!known) refetchRunning();
      },
      onerror() {
        store().setConnected(false);
        return RETRY_MS;
      },
    }).catch(() => store().setConnected(false));
    return () => {
      controller.abort();
      store().setConnected(false);
    };
  }, [active, token, queryClient]);

  useEffect(
    () =>
      useInvoiceSyncRunsStore.subscribe((next, prev) => {
        if (finishedRunIds(prev.runs, next.runs).length > 0)
          invalidateInvoiceLists(queryClient);
      }),
    [queryClient],
  );
}
