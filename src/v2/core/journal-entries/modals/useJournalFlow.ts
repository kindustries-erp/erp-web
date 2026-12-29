import * as React from "react";
import type { FlowIssue } from "@/v2/shared/api/flowResult";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useApproveJournalMutation,
  useJournalActionMutation,
  type JournalAction,
} from "../api/mutations/useJournalEntryMutations";
import { useJournalPairsQuery } from "../api/queries/useJournalPairsQuery";
import { SOURCE_CHANGED_ISSUE } from "../domain/journalEntry";

export interface JournalActionTarget {
  action: JournalAction;
  id: string;
}

/** Trạng thái của các hộp thoại duyệt, từ chối, hủy, xóa */
export function useJournalFlow(onDone: () => void) {
  const { t } = useV2Translation();
  const [approveIds, setApproveIds] = React.useState<string[] | null>(null);
  const [failures, setFailures] = React.useState<FlowIssue[]>([]);
  const [target, setTarget] = React.useState<JournalActionTarget | null>(null);
  const [reason, setReason] = React.useState("");
  const approve = useApproveJournalMutation(t);
  const action = useJournalActionMutation(t, () => {
    setTarget(null);
    onDone();
  });

  const lookup = useJournalPairsQuery(
    approveIds ?? (target ? [target.id] : []),
  );

  const runApprove = (ids: string[], acceptStale = false) =>
    approve.mutate(
      { ids, acceptStale },
      {
        onSuccess: ({ data, issues }) => {
          const done = data.filter((r) => r.ok).length;
          if (done) {
            useV2ToastStore.getState().showToast({
              variant: "success",
              title: `${t("v2.journalEntries.toast.approved", "Đã duyệt")} ${done}`,
            });
          }
          setApproveIds(null);
          setFailures(issues);
          onDone();
        },
      },
    );

  /** Chỉ bút toán lệch nguồn mới duyệt lại được bằng `acceptStale`; lỗi khác phải sửa trước. */
  const staleIds = failures.flatMap((f) =>
    f.code === SOURCE_CHANGED_ISSUE && f.ref ? [f.ref.id] : [],
  );

  return {
    t,
    approveIds,
    askApprove: setApproveIds,
    closeApprove: () => setApproveIds(null),
    runApprove,
    approving: approve.isPending,
    /** Bút toán sắp xử lý kèm bút toán cặp, để hộp xác nhận nói rõ */
    lookup,
    failures,
    staleIds,
    closeFailures: () => setFailures([]),
    target,
    reason,
    setReason,
    ask: (next: JournalAction, id: string) => {
      setReason("");
      setTarget({ action: next, id });
    },
    closeTarget: () => setTarget(null),
    runAction: () => {
      if (target) action.mutate({ ...target, reason: reason.trim() });
    },
    acting: action.isPending,
  };
}
