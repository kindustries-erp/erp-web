import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { EinvoiceSyncRunKind } from "../api/dtos/einvoiceSyncRun.dto";
import type { InvoiceSyncDirection } from "../api/dtos/invoiceSync.dto";
import { einvoiceSyncFinanceApi as api } from "../api/einvoiceSyncFinanceApi";
import { findLatestRun } from "./invoiceSyncRuns.helper";
import { loadRunHistory, SYNC_RUNS_QUERY_KEY } from "./invoiceSyncRuns.loader";
import { useInvoiceSyncRunsStore } from "./useInvoiceSyncRunsStore";

/** Số lượt gần nhất (mọi loại) đọc để tìm lượt cùng loại của drawer. */
export const LATEST_RUN_LOOKUP_SIZE = 20;

export interface UseLatestSyncRunInput {
  kinds: readonly EinvoiceSyncRunKind[];
  direction: InvoiceSyncDirection;
  /** Chỉ đọc khi drawer đang mở. */
  enabled: boolean;
}

/**
 * Trang chưa theo dõi lượt nào cùng loại và chiều (vừa tải lại trang, lượt đã xong):
 * đọc lượt gần nhất từ server rồi nạp log, để mở drawer vẫn thấy kết quả lượt trước.
 */
export function useLatestSyncRun({
  kinds,
  direction,
  enabled,
}: UseLatestSyncRunInput) {
  const queryClient = useQueryClient();
  const kindsKey = kinds.join(",");
  const tracked = useInvoiceSyncRunsStore((s) =>
    Boolean(findLatestRun(s.runs, kinds, direction)),
  );
  const latest = useQuery({
    queryKey: [...SYNC_RUNS_QUERY_KEY, "latest", direction, kindsKey],
    queryFn: () =>
      api.listRuns({ direction, pageSize: LATEST_RUN_LOOKUP_SIZE }),
    enabled: enabled && !tracked,
    staleTime: 0,
  });

  useEffect(() => {
    const dto = latest.data?.items.find((r) =>
      kindsKey.split(",").includes(r.kind),
    );
    const store = useInvoiceSyncRunsStore.getState();
    if (!dto || store.runs[dto.id]) return;
    store.seed(dto);
    void loadRunHistory(queryClient, dto.id);
  }, [latest.data, kindsKey, queryClient]);
}
