import { useCallback, useEffect, useState } from "react";
import { fetchEventSource } from "@microsoft/fetch-event-source";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { INVOICE_SYNC_STREAM_PATH } from "../api/invoiceSyncApi";
import type { InvoiceSyncEventDto } from "../api/dtos/invoiceSync.dto";
import {
  applySyncEvent,
  completeSyncRun,
  createSyncRunId,
  failSyncRun,
  IDLE_SYNC_STATE,
  startSyncRun,
} from "./invoiceSyncStream.helper";

const RETRY_MS = 3000;

/**
 * Nghe SSE `portal/progress` khi `enabled` (drawer đang mở) và giữ terminal của một lượt.
 * Gọi `start()` lấy `runId` TRƯỚC khi gửi request, để không lỡ các dòng đầu của lượt.
 * Sự kiện của lượt khác (cron, người khác) bị bỏ qua.
 */
export function useInvoiceSyncStream(enabled: boolean) {
  const token = useAuthStore((s) => s.accessToken);
  const [run, setRun] = useState(IDLE_SYNC_STATE);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!enabled || !token) {
      setConnected(false);
      return;
    }
    const controller = new AbortController();
    void fetchEventSource(`${V2_API_BASE_URL}${INVOICE_SYNC_STREAM_PATH}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
      openWhenHidden: true,
      async onopen(res) {
        if (!res.ok) throw new Error(`SSE đồng bộ hóa đơn: ${res.status}`);
        setConnected(true);
      },
      onmessage(ev) {
        if (!ev.data) return;
        try {
          const event = JSON.parse(ev.data) as InvoiceSyncEventDto;
          setRun((prev) => applySyncEvent(prev, event));
        } catch {
          /* dòng keep-alive không phải JSON */
        }
      },
      onerror() {
        setConnected(false);
        return RETRY_MS;
      },
    }).catch(() => setConnected(false));

    return () => {
      controller.abort();
      setConnected(false);
    };
  }, [enabled, token]);

  const start = useCallback((): string => {
    const runId = createSyncRunId();
    setRun(startSyncRun(runId));
    return runId;
  }, []);
  const fail = useCallback(
    (message: string) => setRun((prev) => failSyncRun(prev, message)),
    [],
  );
  /** Request của lượt đã xong: đóng lượt nếu còn `running` (lỡ sự kiện `done`). */
  const complete = useCallback(
    (runId: string) => setRun((prev) => completeSyncRun(prev, runId)),
    [],
  );
  const reset = useCallback(() => setRun(IDLE_SYNC_STATE), []);

  return { run, connected, start, fail, complete, reset };
}
