import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { readFlowIssues, type FlowIssue } from "@/v2/shared/api/flowResult";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { defaultSelection } from "../domain/rules/reconciliationChange.rule";
import type { ReconciliationTranslate } from "../domain/rules/reconciliationText.rule";
import type {
  ReconciliationDiff,
  ReconciliationPort,
} from "../domain/types/reconciliation.types";

export interface ReconciliationDraftReviewOptions {
  k: ReconciliationTranslate;
  /** Kiểm tra nháp ở bản `version`, trả thay đổi theo dạng của core. */
  preview: (version: number) => Promise<ReconciliationDiff>;
  apply: ReconciliationPort["apply"];
  /** Lưu hết nháp trước khi kiểm tra; `false` là chưa lưu được. */
  flush: () => Promise<boolean>;
  getVersion: () => number;
  onApplied: () => void;
}

/** Kiểm tra nháp, xem trước rồi ghi một lần. Lỗi ghi thì bản xem trước không dùng tiếp được, nháp vẫn còn. */
export function useReconciliationDraftReview(
  options: ReconciliationDraftReviewOptions,
) {
  const { k } = options;
  const showToast = useV2ToastStore((s) => s.showToast);
  const [preview, setPreview] = React.useState<ReconciliationDiff | null>(null);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [confirming, setConfirming] = React.useState(false);
  const [issues, setIssues] = React.useState<FlowIssue[]>([]);
  const close = () => {
    setPreview(null);
    setConfirming(false);
  };
  const fail = (key: string) => (error: unknown) => {
    setIssues(readFlowIssues(error));
    showToast({
      title: extractV2ApiError(error, k(key)),
      variant: "destructive",
    });
  };

  const checking = useMutation({
    mutationFn: async () => {
      if (!(await options.flush())) throw new Error("draft-not-saved");
      return options.preview(options.getVersion());
    },
    onMutate: () => setIssues([]),
    onSuccess: (next) => {
      if (!next.changes.length && !next.errors.length) {
        showToast({ title: k("preview.empty") });
        return;
      }
      setPreview(next);
      setSelected(defaultSelection(next.changes));
    },
    onError: (error) =>
      fail(
        error.message === "draft-not-saved"
          ? "page.saveFirst"
          : "page.checkError",
      )(error),
  });
  const applying = useMutation({
    mutationFn: (ids: string[]) => options.apply(preview!.batchId, ids),
    onSuccess: ({ applied }) => {
      showToast({
        title: k("preview.applied", { count: applied }),
        variant: "success",
      });
      close();
      options.onApplied();
    },
    onError: (error) => {
      fail("preview.applyError")(error);
      close();
    },
  });

  return {
    preview,
    selected,
    setSelected,
    confirming,
    setConfirming,
    issues,
    close,
    checking: checking.isPending,
    check: () => checking.mutate(),
    applying: applying.isPending,
    apply: (ids: string[]) =>
      applying.mutateAsync(ids).then(
        () => true,
        () => false,
      ),
  };
}
