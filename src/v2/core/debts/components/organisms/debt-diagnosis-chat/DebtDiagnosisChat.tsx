import * as React from "react";
import { MessageCircleQuestion } from "lucide-react";
import { V2ChatBubble, V2TypingIndicator } from "@/v2/shared/components/atoms";
import { V2ChatComposer } from "@/v2/shared/components/molecules/v2-chat-composer";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2FloatingChat } from "@/v2/shared/components/organisms/v2-floating-chat";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type {
  DebtDiagnosisApi,
  DebtDiagnosisCreateReceipt,
  DebtDiagnosisReceiptSource,
} from "../../../domain/types/debtDiagnosis.types";
import {
  useDebtDiagnosisChat,
  type DebtDiagnosisEntry,
} from "../../../hooks/useDebtDiagnosisChat";
import { DebtDiagnosisAnswerView } from "./DebtDiagnosisAnswerView";

export interface DebtDiagnosisChatProps {
  api: DebtDiagnosisApi;
  /** Lập phiếu thu từ dòng sao kê; bỏ trống thì chat chỉ cho xác nhận dòng tiền. */
  onCreateReceipt?: DebtDiagnosisCreateReceipt;
  /** Câu hỏi gửi từ nơi khác (vd. nút trong drawer). Object mới thì mở chat và hỏi ngay. */
  request?: { question: string } | null;
}

/** Chat nổi trả lời vì sao xe hoặc khách còn nợ. */
export const DebtDiagnosisChat: React.FC<DebtDiagnosisChatProps> = ({
  api,
  onCreateReceipt,
  request,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const [removing, setRemoving] = React.useState<{
    entry: DebtDiagnosisEntry;
    id: string;
  } | null>(null);
  const chat = useDebtDiagnosisChat(api);
  const { ask } = chat;
  const busy = chat.asking || chat.saving;

  /** Trên điện thoại chat che hết màn hình: tạm đóng để thấy form phiếu thu, lưu xong thì mở lại. */
  const createReceipt = (
    entry: DebtDiagnosisEntry,
    source: DebtDiagnosisReceiptSource,
  ) => {
    if (isMobile) setOpen(false);
    onCreateReceipt?.(source, () => {
      setOpen(true);
      chat.refresh(entry);
    });
  };

  const handled = React.useRef<typeof request>(null);
  React.useEffect(() => {
    if (!request || handled.current === request) return;
    handled.current = request;
    setOpen(true);
    ask(request.question);
  }, [request, ask]);

  return (
    <>
      <V2FloatingChat
        open={open}
        onOpenChange={setOpen}
        title={t("v2.debts.diagnosis.title")}
        subtitle={t("v2.debts.diagnosis.subtitle")}
        launcherLabel={t("v2.debts.diagnosis.launcher")}
        launcherIcon={<MessageCircleQuestion className="h-5 w-5" />}
        scrollKey={chat.entries.length}
        footer={
          <V2ChatComposer
            onSend={ask}
            disabled={busy}
            placeholder={t("v2.debts.diagnosis.placeholder")}
            attachLabel=""
            sendLabel={t("v2.debts.diagnosis.send")}
          />
        }
      >
        <V2ChatBubble>{t("v2.debts.diagnosis.greeting")}</V2ChatBubble>
        {chat.entries.map((entry) => (
          <React.Fragment key={entry.id}>
            <V2ChatBubble role="user">{entry.question}</V2ChatBubble>
            {entry.answer && (
              <DebtDiagnosisAnswerView
                answer={entry.answer}
                disabled={busy}
                onAsk={ask}
                onConfirm={(input) => chat.confirm(entry, input)}
                onRemove={(id) => setRemoving({ entry, id })}
                onCreateReceipt={
                  onCreateReceipt && ((source) => createReceipt(entry, source))
                }
              />
            )}
            {entry.error && (
              <V2ChatBubble
                aria-live="assertive"
                className="border-destructive text-destructive"
              >
                {entry.error}
              </V2ChatBubble>
            )}
          </React.Fragment>
        ))}
        {busy && <V2TypingIndicator label={t("v2.debts.diagnosis.checking")} />}
      </V2FloatingChat>
      <V2ConfirmModal
        open={!!removing}
        variant="warning"
        title={t("v2.debts.diagnosis.removeTitle")}
        message={t("v2.debts.diagnosis.removeMessage")}
        confirmLabel={t("v2.debts.diagnosis.remove")}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) chat.removeConfirmation(removing.entry, removing.id);
          setRemoving(null);
        }}
      />
    </>
  );
};
DebtDiagnosisChat.displayName = "DebtDiagnosisChat";
