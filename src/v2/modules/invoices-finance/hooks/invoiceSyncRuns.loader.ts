import type { QueryClient } from "@tanstack/react-query";
import {
  einvoiceSyncFinanceApi as api,
  RUN_LINES_PAGE_SIZE,
} from "../api/einvoiceSyncFinanceApi";
import { contiguousSeqEnd } from "./invoiceSyncRuns.helper";
import { MAX_SYNC_LINES } from "./invoiceSyncStream.helper";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";

export const SYNC_RUNS_QUERY_KEY = ["einvoice-sync-runs"] as const;
export const SYNC_RUNS_RUNNING_QUERY_KEY = [
  ...SYNC_RUNS_QUERY_KEY,
  "running",
] as const;

const store = () => useInvoiceSyncRunsStore.getState();

/** Đọc lại thông tin một lượt; lượt chưa kịp ghi DB (404) thì bỏ qua. */
export async function refreshRun(queryClient: QueryClient, runId: string) {
  try {
    const dto = await queryClient.fetchQuery({
      queryKey: [...SYNC_RUNS_QUERY_KEY, "run", runId],
      queryFn: () => api.getRun(runId),
      staleTime: 0,
      gcTime: 0,
    });
    store().seed(dto);
    return true;
  } catch {
    return false;
  }
}

/**
 * Nạp log của lượt từ dòng chưa có, tối đa `MAX_SYNC_LINES` dòng cuối,
 * rồi ghép với dòng SSE theo `seq`.
 */
export async function loadRunHistory(
  queryClient: QueryClient,
  runId: string,
  { withMeta = false }: { withMeta?: boolean } = {},
) {
  if (withMeta && !(await refreshRun(queryClient, runId))) return;
  const run = store().runs[runId];
  if (!run) return;
  // Lượt mới thấy: chỉ lấy đoạn cuối. Lượt đã có log: đọc tiếp từ chỗ bắt đầu hổng.
  let afterSeq = run.historyLoaded
    ? contiguousSeqEnd(run.lines)
    : Math.max(run.lastSeq - MAX_SYNC_LINES, 0);
  try {
    for (let page = 0; page * RUN_LINES_PAGE_SIZE < MAX_SYNC_LINES; page++) {
      const after = afterSeq;
      const res = await queryClient.fetchQuery({
        queryKey: [...SYNC_RUNS_QUERY_KEY, "lines", runId, after],
        queryFn: () => api.getRunLines(runId, after),
        staleTime: 0,
        gcTime: 0,
      });
      store().mergeLines(runId, res.items);
      const last = res.items[res.items.length - 1];
      if (!last || res.items.length < RUN_LINES_PAGE_SIZE) break;
      afterSeq = last.seq;
    }
  } catch {
    // Không đọc được log cũ: vẫn theo dõi tiếp bằng SSE.
    store().mergeLines(runId, []);
  }
}
