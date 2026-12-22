import { useCallback, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { EinvoiceSyncRunKind } from "../api/dtos/einvoiceSyncRun.dto";
import type { InvoiceSyncDirection } from "../api/dtos/invoiceSync.dto";
import {
  findActiveRun,
  findLatestRun,
  type TrackedSyncRun,
} from "./invoiceSyncRuns.helper";
import { loadRunHistory } from "./invoiceSyncRuns.loader";
import { createSyncRunId, IDLE_SYNC_STATE } from "./invoiceSyncStream.helper";
import type { InvoiceSyncRunState } from "./invoiceSyncStream.type";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";
import { useLatestSyncRun } from "./useLatestSyncRun";

export interface UseInvoiceSyncRunInput {
  /** Loại lượt drawer theo dõi. */
  kinds: readonly EinvoiceSyncRunKind[];
  direction: InvoiceSyncDirection;
  /** Drawer đang mở: được đọc lượt gần nhất từ server khi trang chưa có. */
  open?: boolean;
}

const store = () => useInvoiceSyncRunsStore.getState();

/**
 * Terminal của một drawer, đọc từ store lượt của trang (`useInvoiceSyncRunsTracker`).
 * Hiện lượt anh vừa chạy; nếu lượt đó không còn chạy mà có lượt khác cùng loại và chiều
 * đang chạy (cron, tab khác, lượt giữ khóa khi bị 409) thì hiện lượt đang chạy.
 * Không có lượt nào đang chạy thì hiện lượt gần nhất cùng loại và chiều, kể cả đã xong
 * hoặc vừa tải lại trang (đọc từ server). Đóng drawer không mất gì: mở lại vẫn thấy đủ log.
 */
export function useInvoiceSyncRun({
  kinds,
  direction,
  open = false,
}: UseInvoiceSyncRunInput) {
  const queryClient = useQueryClient();
  const runs = useInvoiceSyncRunsStore((s) => s.runs);
  const connected = useInvoiceSyncRunsStore((s) => s.connected);
  useLatestSyncRun({ kinds, direction, enabled: open });
  const [focusId, setFocusId] = useState<string | null>(null);
  const focusRef = useRef<string | null>(null);
  /** `reset` (Nhập thêm): không hiện lại lượt đã xong cho tới lượt kế tiếp. */
  const [cleared, setCleared] = useState(false);

  const focus = (id: string | null) => {
    focusRef.current = id;
    setFocusId(id);
    setCleared(id === null);
  };

  const focused = focusId ? runs[focusId] : undefined;
  const own =
    focused && (focused.direction ?? direction) === direction
      ? focused
      : undefined;
  const active = findActiveRun(runs, kinds, direction);
  const current: TrackedSyncRun | undefined =
    own?.status === "running"
      ? own
      : (active ??
        (cleared ? undefined : (own ?? findLatestRun(runs, kinds, direction))));
  const run: InvoiceSyncRunState = current ?? IDLE_SYNC_STATE;

  /** Lấy `runId` TRƯỚC khi gửi request để không lỡ dòng đầu. */
  const start = useCallback(
    (kind: EinvoiceSyncRunKind): string => {
      const runId = createSyncRunId();
      store().register(runId, { kind, direction });
      focus(runId);
      return runId;
    },
    [direction],
  );
  /** Request hỏng trước khi server phát dòng cuối: ghi lỗi vào lượt vừa mở. */
  const fail = useCallback((message: string) => {
    if (focusRef.current) store().fail(focusRef.current, message);
  }, []);
  /** Request xong mà lỡ sự kiện `done`: đóng lượt nếu còn `running`. */
  const complete = useCallback((runId: string) => store().complete(runId), []);
  /** Nối vào lượt có sẵn (409 kèm `runId`): bỏ lượt tạm vừa mở, đọc thông tin và log cũ. */
  const attach = useCallback(
    (runId: string) => {
      const prev = focusRef.current;
      if (prev && prev !== runId) store().discardEmpty(prev);
      focus(runId);
      void loadRunHistory(queryClient, runId, { withMeta: true });
    },
    [queryClient],
  );
  const reset = useCallback(() => focus(null), []);

  return {
    run,
    /** Thông tin lượt đang hiện (nguồn chạy, người chạy, giờ bắt đầu). */
    current,
    running: run.status === "running",
    connected,
    start,
    fail,
    complete,
    attach,
    reset,
  };
}
