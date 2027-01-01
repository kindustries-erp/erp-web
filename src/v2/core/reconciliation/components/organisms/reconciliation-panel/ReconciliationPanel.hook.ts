import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  ReconciliationPort,
  ReconciliationDiff,
} from "../../../domain/types/reconciliation.types";
import { defaultSelection } from "../../../domain/rules/reconciliationChange.rule";
import { scopedReconciliationText } from "../../../domain/rules/reconciliationText.rule";
import {
  settle,
  useReconciliationHistory,
} from "../../../hooks/useReconciliationHistory";
import { useReconciliationFeedback } from "../../../hooks/useReconciliationFeedback";

/**
 * State và thao tác đối chiếu. Người gọi giữ hook để đặt nút "Áp dụng" ở footer drawer.
 * `enabled` là đang mở (chưa mở thì không tải lịch sử).
 */
export function useReconciliationPanel(
  port: ReconciliationPort,
  enabled = true,
) {
  const { t } = useV2Translation();
  const client = useQueryClient();
  const [preview, setPreview] = React.useState<ReconciliationDiff | null>(null);
  const [tab, setTab] = React.useState("file");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [confirming, setConfirming] = React.useState(false);
  // Drawer xem trước toàn bộ file (module trả `review`): tự mở sau upload, đóng rồi mở lại được.
  const [reviewOpen, setReviewOpen] = React.useState(false);
  const k = scopedReconciliationText(t, port.textScope);
  const feedback = useReconciliationFeedback(k);
  const { fail, done } = feedback;
  const past = useReconciliationHistory(port, feedback, enabled);
  const { setPage } = past;
  const clearFeedback = feedback.clear;
  // Tăng mỗi lần đóng hoặc đổi nguồn: upload trả về muộn của lượt cũ thì bỏ.
  const session = React.useRef(0);
  const reset = React.useCallback(() => {
    session.current += 1;
    setPreview(null);
    setSelected([]);
    setConfirming(false);
    setReviewOpen(false);
    setTab("file");
    setPage(1);
    clearFeedback();
  }, [clearFeedback, setPage]);
  // Lỗi của lệnh vừa bị từ chối thuộc tab đã gửi lệnh; đổi tab thì xóa.
  const changeTab = (next: string) => {
    setTab(next);
    clearFeedback();
  };
  const scope = port.queryKey.join("|");
  React.useEffect(() => reset, [scope, reset]);
  const exporting = useMutation({
    mutationFn: port.exportFile,
    onSuccess: () => {
      done(k("export.done"));
      void client.invalidateQueries({ queryKey: port.queryKey });
    },
    onError: fail("export.error"),
  });
  const uploading = useMutation({
    mutationFn: port.preview,
    onMutate: () => {
      setPreview(null);
      return session.current;
    },
    onSuccess: (data, file, started) => {
      void client.invalidateQueries({ queryKey: port.queryKey });
      if (started !== session.current) return;
      setPreview({ ...data, fileName: data.fileName ?? file.name });
      setSelected(defaultSelection(data.changes));
      setReviewOpen(!!data.review);
    },
    onError: fail("upload.error"),
  });
  const applying = useMutation({
    mutationFn: (ids: string[]) => port.apply(preview!.batchId, ids),
    onSuccess: ({ applied }) => {
      done(k("preview.applied", { count: applied }));
      setPreview(null);
      setReviewOpen(false);
      past.refresh();
    },
    // Số liệu đã đổi (issue `RECONCILIATION_STALE`): bản xem trước không còn dùng được.
    onError: (error) => {
      fail("preview.applyError")(error);
      setPreview(null);
      setReviewOpen(false);
    },
  });
  return {
    /** Phạm vi chữ của module, để panel đặt vào context. */
    textScope: port.textScope,
    /** Lỗi có mã của lệnh vừa bị từ chối. */
    issues: feedback.issues,
    tab,
    setTab: changeTab,
    selected,
    setSelected,
    confirming,
    setConfirming,
    /**
     * Đang xem trước và còn mục để áp. Có `review` thì nút áp dụng nằm trong drawer xem trước,
     * người gọi không đặt nút ở footer (module có `review` phải truyền `reviewView` cho panel).
     */
    canApply: tab === "file" && !!preview?.changes.length && !preview.review,
    reviewOpen: reviewOpen && !!preview?.review,
    openReview: () => setReviewOpen(true),
    closeReview: () => {
      setReviewOpen(false);
      setConfirming(false);
    },
    /** Đóng drawer: bỏ bản xem trước đang dở và về trang lịch sử đầu. */
    reset,
    preview,
    ...past,
    exporting,
    uploading,
    applying,
    reject: () => feedback.reject(k("upload.rejected")),
    apply: (ids: string[]) => settle(applying.mutateAsync(ids)),
  };
}

export type ReconciliationPanelState = ReturnType<
  typeof useReconciliationPanel
>;
