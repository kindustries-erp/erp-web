import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  ReconciliationBatch,
  ReconciliationPort,
  ReconciliationDiff,
} from "../../../domain/types/reconciliation.types";
import { defaultSelection } from "../../../domain/rules/reconciliationChange.rule";

/**
 * State và thao tác đối chiếu. Người gọi giữ hook để đặt nút "Áp dụng" ở footer drawer.
 * `enabled` là đang mở (chưa mở thì không tải lịch sử).
 */
export function useReconciliationPanel(
  port: ReconciliationPort,
  enabled = true,
) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const client = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [preview, setPreview] = React.useState<ReconciliationDiff | null>(null);
  const [tab, setTab] = React.useState("file");
  const [selected, setSelected] = React.useState<string[]>([]);
  const [confirming, setConfirming] = React.useState(false);
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.reconciliation.${key}`, v);
  const fail = (key: string) => (error: unknown) =>
    showToast({
      title: extractV2ApiError(error, k(key)),
      variant: "destructive",
    });
  const done = (title: string) => showToast({ title, variant: "success" });
  const refresh = () => {
    void client.invalidateQueries({ queryKey: port.queryKey });
    port.onDataChanged();
  };

  const history = useQuery({
    queryKey: [...port.queryKey, page],
    queryFn: () => port.history(page),
    enabled,
  });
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
    onMutate: () => setPreview(null),
    onSuccess: (data) => {
      setPreview(data);
      setSelected(defaultSelection(data.changes));
      void client.invalidateQueries({ queryKey: port.queryKey });
    },
    onError: fail("upload.error"),
  });
  const applying = useMutation({
    mutationFn: (ids: string[]) => port.apply(preview!.batchId, ids),
    onSuccess: ({ applied }) => {
      done(k("preview.applied", { count: applied }));
      setPreview(null);
      refresh();
    },
    // 409: số liệu đã đổi, bản xem trước không còn dùng được.
    onError: (error) => {
      fail("preview.applyError")(error);
      setPreview(null);
    },
  });
  const reverting = useMutation({
    mutationFn: (batch: ReconciliationBatch) => port.revert(batch.id, false),
    onSuccess: () => {
      done(k("revert.done"));
      refresh();
    },
    onError: fail("revert.error"),
  });

  const settle = (promise: Promise<unknown>) =>
    promise.then(
      () => true,
      () => false,
    );

  return {
    tab,
    setTab,
    selected,
    setSelected,
    confirming,
    setConfirming,
    /** Đang xem trước và còn mục để áp. */
    canApply: tab === "file" && !!preview?.changes.length,
    /** Đóng drawer: bỏ bản xem trước đang dở. */
    reset: () => {
      setPreview(null);
      setSelected([]);
      setConfirming(false);
      setTab("file");
    },
    preview,
    history,
    exporting,
    uploading,
    applying,
    reverting,
    setPage,
    reject: () =>
      showToast({ title: k("upload.rejected"), variant: "destructive" }),
    apply: (ids: string[]) => settle(applying.mutateAsync(ids)),
    revert: (batch: ReconciliationBatch) =>
      settle(reverting.mutateAsync(batch)),
    previewRevert: (batch: ReconciliationBatch) =>
      port.revert(batch.id, true).catch((error) => {
        fail("revert.error")(error);
        return null;
      }),
    download: (batch: ReconciliationBatch) =>
      void port.downloadFile(batch).catch(fail("history.downloadError")),
  };
}

export type ReconciliationPanelState = ReturnType<
  typeof useReconciliationPanel
>;
