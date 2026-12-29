import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2FlowIssues } from "@/v2/shared/components/molecules/v2-flow-issues";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import {
  journalApproveMessage,
  journalPairMessage,
} from "./journalPairMessage";
import type { useJournalFlow } from "./useJournalFlow";

const TITLES = {
  reject: "Từ chối bút toán",
  cancel: "Hủy bút toán đã ghi sổ",
  remove: "Xóa bút toán chờ duyệt",
} as const;

export function JournalFlowDialogs({
  flow,
}: {
  flow: ReturnType<typeof useJournalFlow>;
}) {
  const { t, target, approveIds, failures, staleIds, lookup } = flow;
  const pairText = target
    ? journalPairMessage(t, target.action, lookup.entries[0])
    : "";
  const cancelLabel = t("v2.common.cancel", "Hủy");

  return (
    <>
      <V2ConfirmModal
        open={Boolean(approveIds)}
        title={t("v2.journalEntries.approve.title", "Duyệt bút toán")}
        message={journalApproveMessage(
          t,
          approveIds ?? [],
          lookup.entries,
          lookup.skipped,
        )}
        confirmLabel={t("v2.journalEntries.actions.approve", "Duyệt")}
        cancelLabel={cancelLabel}
        isLoading={flow.approving}
        confirmDisabled={lookup.loading}
        onConfirm={() => {
          if (approveIds) flow.runApprove(approveIds);
        }}
        onCancel={flow.closeApprove}
        onOpenChange={(open) => !open && flow.closeApprove()}
      />
      <V2ConfirmModal
        open={Boolean(target)}
        title={
          target
            ? t(
                `v2.journalEntries.confirm.${target.action}`,
                TITLES[target.action],
              )
            : ""
        }
        message={
          target?.action === "remove" ? (
            pairText ||
            t(
              "v2.journalEntries.confirm.removeMessage",
              "Bút toán có thể được tạo lại từ chứng từ nguồn.",
            )
          ) : (
            <div className="space-y-2">
              {pairText && <V2Text variant="body-sm">{pairText}</V2Text>}
              <V2Textarea
                rows={3}
                maxLength={500}
                value={flow.reason}
                placeholder={t("v2.journalEntries.confirm.reason", "Lý do")}
                onChange={(event) => flow.setReason(event.target.value)}
              />
            </div>
          )
        }
        confirmLabel={t("v2.common.confirm", "Xác nhận")}
        cancelLabel={cancelLabel}
        variant="danger"
        isLoading={flow.acting}
        confirmDisabled={lookup.loading}
        onConfirm={flow.runAction}
        onCancel={flow.closeTarget}
        onOpenChange={(open) => !open && flow.closeTarget()}
      />
      <V2Modal
        open={failures.length > 0}
        onOpenChange={(open) => !open && flow.closeFailures()}
        title={t("v2.journalEntries.approve.failed", "Chưa duyệt được")}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <V2Button size="sm" variant="outline" onClick={flow.closeFailures}>
              {t("v2.common.close", "Đóng")}
            </V2Button>
            {staleIds.length > 0 && (
              <V2Button
                size="sm"
                disabled={flow.approving}
                onClick={() => flow.runApprove(staleIds, true)}
              >
                {t(
                  "v2.journalEntries.approve.acceptStale",
                  "Duyệt dù lệch nguồn",
                )}
              </V2Button>
            )}
          </div>
        }
      >
        <V2FlowIssues issues={failures} />
      </V2Modal>
    </>
  );
}
