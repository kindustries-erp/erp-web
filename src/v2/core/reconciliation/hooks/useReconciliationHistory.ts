import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ReconciliationBatch,
  ReconciliationHistoryPort,
} from "../domain/types/reconciliation.types";
import type { useReconciliationFeedback } from "./useReconciliationFeedback";

/** Đổi lời hứa thành được hay không được; lỗi đã báo ở `onError`. */
export const settle = (promise: Promise<unknown>) =>
  promise.then(
    () => true,
    () => false,
  );

/** Lịch sử các lần ghi: tải lại file cũ, bỏ lô chờ, hoàn tác. `enabled` là đang mở. */
export function useReconciliationHistory(
  port: ReconciliationHistoryPort,
  { fail, done, k }: ReturnType<typeof useReconciliationFeedback>,
  enabled = true,
) {
  const client = useQueryClient();
  const [page, setPage] = React.useState(1);
  const reload = () =>
    void client.invalidateQueries({ queryKey: port.queryKey });
  const refresh = () => {
    reload();
    port.onDataChanged();
  };
  const history = useQuery({
    queryKey: [...port.queryKey, page],
    queryFn: () => port.history(page),
    enabled,
  });
  const reverting = useMutation({
    mutationFn: (batch: ReconciliationBatch) => port.revert(batch.id, false),
    onSuccess: () => {
      done(k("revert.done"));
      refresh();
    },
    onError: fail("revert.error"),
  });
  const discarding = useMutation({
    mutationFn: (batch: ReconciliationBatch) => port.discard!(batch.id),
    onSuccess: () => {
      done(k("history.discardDone"));
      reload();
    },
    onError: fail("history.discardError"),
  });
  return {
    history,
    reverting,
    discarding,
    setPage,
    /** Sau khi ghi: lấy lại lịch sử và số liệu nghiệp vụ. */
    refresh,
    revert: (batch: ReconciliationBatch) =>
      settle(reverting.mutateAsync(batch)),
    previewRevert: (batch: ReconciliationBatch) =>
      port.revert(batch.id, true).catch((error) => {
        fail("revert.error")(error);
        return null;
      }),
    download: (batch: ReconciliationBatch) =>
      void port.downloadFile(batch).catch(fail("history.downloadError")),
    /** Thao tác tùy module: không có trong port thì ẩn. */
    discard: port.discard
      ? (batch: ReconciliationBatch) => settle(discarding.mutateAsync(batch))
      : undefined,
    downloadResult: port.downloadResult
      ? (batch: ReconciliationBatch) =>
          void port.downloadResult!(batch).catch(fail("history.downloadError"))
      : undefined,
  };
}

export type ReconciliationHistoryState = Omit<
  ReturnType<typeof useReconciliationHistory>,
  "refresh"
>;

/** Trạng thái của hook sang thuộc tính của bảng lịch sử. */
export const toHistoryProps = (
  state: ReconciliationHistoryState,
  canRevert: boolean,
) => ({
  data: state.history.data,
  loading: state.history.isLoading,
  canRevert,
  reverting: state.reverting.isPending,
  onPageChange: state.setPage,
  onDownload: state.download,
  onPreviewRevert: state.previewRevert,
  onRevert: state.revert,
  onDiscard: state.discard,
  discarding: state.discarding.isPending,
  onDownloadResult: state.downloadResult,
});
