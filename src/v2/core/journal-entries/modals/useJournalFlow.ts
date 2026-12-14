import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useApproveJournalMutation,
  useJournalActionMutation,
  type JournalAction,
} from "../api/mutations/useJournalEntryMutations";
import type { ApproveResult } from "../domain/journalEntry";

export interface JournalActionTarget {
  action: JournalAction;
  id: string;
}

/** Trạng thái của các hộp thoại duyệt, từ chối, hủy, xóa */
export function useJournalFlow(onDone: () => void) {
  const { t } = useV2Translation();
  const [approveIds, setApproveIds] = React.useState<string[] | null>(null);
  const [failures, setFailures] = React.useState<ApproveResult[]>([]);
  const [target, setTarget] = React.useState<JournalActionTarget | null>(null);
  const [reason, setReason] = React.useState("");
  const approve = useApproveJournalMutation(t);
  const action = useJournalActionMutation(t, () => {
    setTarget(null);
    onDone();
  });

  const runApprove = (ids: string[], acceptStale = false) =>
    approve.mutate(
      { ids, acceptStale },
      {
        onSuccess: (results) => {
          const failed = results.filter((r) => !r.ok);
          const done = results.length - failed.length;
          if (done) {
            useV2ToastStore.getState().showToast({
              variant: "success",
              title: `${t("v2.journalEntries.toast.approved", "Đã duyệt")} ${done}`,
            });
          }
          setApproveIds(null);
          setFailures(failed);
          onDone();
        },
      },
    );

  return {
    t,
    approveIds,
    askApprove: setApproveIds,
    closeApprove: () => setApproveIds(null),
    runApprove,
    approving: approve.isPending,
    failures,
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
