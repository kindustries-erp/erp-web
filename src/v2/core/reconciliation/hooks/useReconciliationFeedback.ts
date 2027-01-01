import * as React from "react";
import { type FlowIssue, readFlowIssues } from "@/v2/shared/api/flowResult";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

/**
 * Thông báo của panel đối chiếu: toast cho mọi thao tác, và danh sách lỗi có mã khi lệnh ghi bị
 * từ chối (400 `{ message, issues }`, vd. `RECONCILIATION_STALE`) để panel hiện bằng `V2FlowIssues`.
 * Lệnh thành công hoặc đóng panel thì xóa danh sách.
 */
export function useReconciliationFeedback(k: (key: string) => string) {
  const showToast = useV2ToastStore((s) => s.showToast);
  const [issues, setIssues] = React.useState<FlowIssue[]>([]);
  const clear = React.useCallback(() => setIssues([]), []);
  return {
    k,
    issues,
    clear,
    fail: (key: string) => (error: unknown) => {
      setIssues(readFlowIssues(error));
      showToast({
        title: extractV2ApiError(error, k(key)),
        variant: "destructive",
      });
    },
    done: (title: string) => {
      setIssues([]);
      showToast({ title, variant: "success" });
    },
    reject: (title: string) => showToast({ title, variant: "destructive" }),
  };
}
