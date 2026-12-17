import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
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
  const { t, target, approveIds, failures } = flow;
  const cancelLabel = t("v2.common.cancel", "Hủy");

  return (
    <>
      <V2ConfirmModal
        open={Boolean(approveIds)}
        title={t("v2.journalEntries.approve.title", "Duyệt bút toán")}
        message={`${t("v2.journalEntries.approve.message", "Ghi sổ số bút toán đã chọn:")} ${approveIds?.length ?? 0}`}
        confirmLabel={t("v2.journalEntries.actions.approve", "Duyệt")}
        cancelLabel={cancelLabel}
        isLoading={flow.approving}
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
            t(
              "v2.journalEntries.confirm.removeMessage",
              "Bút toán có thể được tạo lại từ chứng từ nguồn.",
            )
          ) : (
            <V2Textarea
              rows={3}
              maxLength={500}
              value={flow.reason}
              placeholder={t("v2.journalEntries.confirm.reason", "Lý do")}
              onChange={(event) => flow.setReason(event.target.value)}
            />
          )
        }
        confirmLabel={t("v2.common.confirm", "Xác nhận")}
        cancelLabel={cancelLabel}
        variant="danger"
        isLoading={flow.acting}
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
            <V2Button
              size="sm"
              disabled={flow.approving}
              onClick={() =>
                flow.runApprove(
                  failures.map((f) => f.id),
                  true,
                )
              }
            >
              {t(
                "v2.journalEntries.approve.acceptStale",
                "Duyệt dù lệch nguồn",
              )}
            </V2Button>
          </div>
        }
      >
        <ul className="max-h-60 space-y-1 overflow-auto">
          {failures.map((failure) => (
            <li key={failure.id}>
              <V2Text as="span">{failure.message}</V2Text>
            </li>
          ))}
        </ul>
      </V2Modal>
    </>
  );
}
