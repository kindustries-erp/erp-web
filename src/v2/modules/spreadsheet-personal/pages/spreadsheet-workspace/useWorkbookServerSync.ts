import * as React from "react";
import { useIsMutating } from "@tanstack/react-query";
import {
  spreadsheetPersonalKeys,
  useSpreadsheetPersonalDetailQuery,
} from "../../api/useSpreadsheetPersonalQueries";
import type { SpreadsheetPersonalDetail } from "../../api/spreadsheetPersonalApi.types";

export type ServerCopyDecision = "keep" | "load" | "stale";

/**
 * So bản server với mốc `baseUpdatedAt` của bản đang mở:
 * - không mới hơn: giữ nguyên;
 * - mới hơn và chưa có thay đổi chưa lưu: tải bản server;
 * - mới hơn mà đang có thay đổi chưa lưu: báo "có bản mới" để người dùng chọn.
 */
export function resolveServerCopy(
  serverUpdatedAt: string,
  baseUpdatedAt: string | null,
  isDirty: boolean,
): ServerCopyDecision {
  if (
    baseUpdatedAt &&
    Date.parse(serverUpdatedAt) <= Date.parse(baseUpdatedAt)
  ) {
    return "keep";
  }
  return isDirty ? "stale" : "load";
}

export interface UseWorkbookServerSyncParams {
  /** Giá trị `?id=` hiện tại và setter (useV2UrlParam). */
  urlId: string | null;
  setUrlId: (next: string | null) => void;
  workbookId: string | null;
  isDirty: boolean;
  /** Mốc server của nháp khôi phục lúc mount (null khi không có nháp hoặc nháp cũ). */
  initialBaseUpdatedAt: string | null;
  onLoaded: (detail: SpreadsheetPersonalDetail) => void;
}

/**
 * Giữ `?id=` trên URL và đồng bộ với bản đã lưu trên server. Luôn hỏi server khi mở
 * (kể cả khi có nháp) và khi tab trình duyệt hiện lại, để tab khác đã lưu thì tab này
 * không hiện bản cũ.
 */
export function useWorkbookServerSync({
  urlId,
  setUrlId,
  workbookId,
  isDirty,
  initialBaseUpdatedAt,
  onLoaded,
}: UseWorkbookServerSyncParams) {
  const [hydrated, setHydrated] = React.useState(!urlId);
  const [baseUpdatedAt, setBaseUpdatedAt] =
    React.useState(initialBaseUpdatedAt);
  const [staleDetail, setStaleDetail] =
    React.useState<SpreadsheetPersonalDetail | null>(null);
  const queryId = hydrated ? workbookId : urlId;
  const detail = useSpreadsheetPersonalDetailQuery(queryId);
  // Đang lưu: bỏ qua bản refetch giữa chừng (mốc mới chưa kịp ghi nhận).
  const isSaving =
    useIsMutating({ mutationKey: spreadsheetPersonalKeys.save }) > 0;
  const latest = React.useRef({ isDirty, baseUpdatedAt, onLoaded });
  latest.current = { isDirty, baseUpdatedAt, onLoaded };

  const loadDetail = React.useCallback((d: SpreadsheetPersonalDetail) => {
    latest.current.onLoaded(d);
    setBaseUpdatedAt(d.updatedAt);
    setStaleDetail(null);
  }, []);

  React.useEffect(() => {
    const d = detail.data;
    if (isSaving) return;
    if (d && d.id === queryId) {
      const { baseUpdatedAt: base, isDirty: dirty } = latest.current;
      const decision = resolveServerCopy(d.updatedAt, base, dirty);
      if (decision === "load") loadDetail(d);
      else if (decision === "stale") setStaleDetail(d);
      setHydrated(true);
    } else if (detail.isError && !hydrated) {
      // Workbook không còn (đã xóa hoặc không có quyền): bỏ id trên URL.
      setHydrated(true);
    }
  }, [detail.data, detail.isError, hydrated, isSaving, loadDetail, queryId]);

  React.useEffect(() => {
    if (!hydrated) return;
    if ((urlId ?? null) !== workbookId) setUrlId(workbookId);
  }, [hydrated, setUrlId, urlId, workbookId]);

  const { refetch } = detail;
  React.useEffect(() => {
    if (!queryId) return;
    const onVisible = () => {
      if (document.visibilityState === "visible") void refetch();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [queryId, refetch]);

  return {
    isHydrating: !hydrated,
    baseUpdatedAt,
    /** Ghi nhận mốc mới (sau khi lưu); bản "mới hơn" cũ hơn mốc này thì bỏ cờ. */
    setBaseUpdatedAt: React.useCallback((value: string | null) => {
      setBaseUpdatedAt(value);
      setStaleDetail((prev) =>
        prev && value && Date.parse(prev.updatedAt) <= Date.parse(value)
          ? null
          : prev,
      );
    }, []),
    staleDetail,
    /** Mở một bản server (từ drawer hoặc "Tải bản mới") và ghi nhận mốc của nó. */
    loadDetail,
    /** Giữ bản đang sửa: nhận mốc mới, lần Lưu sau sẽ ghi đè có chủ ý. */
    dismissStale: () => {
      if (staleDetail) setBaseUpdatedAt(staleDetail.updatedAt);
      setStaleDetail(null);
    },
    refresh: () => refetch(),
  };
}
