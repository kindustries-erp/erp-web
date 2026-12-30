import * as React from "react";
import { debtMatchText } from "@/v2/core/debts";
import {
  formatIsoDateForDisplay,
  V2ChatBubble,
  V2ChatChoices,
  V2QuestionChat,
} from "@/v2/shared/components";
import {
  useV2QuestionChat,
  type V2QuestionChatEntry,
} from "@/v2/shared/hooks/useV2QuestionChat";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import { GarageCaseAnswerCard } from "./GarageCaseAnswerCard";
import type {
  GarageCaseAnswer,
  GarageCaseAnswerCase,
  GarageCaseChatControl,
  GarageCaseQuestionApi,
} from "./garageCaseQuestion.type";

export interface GarageCaseQuestionChatProps {
  api: GarageCaseQuestionApi;
  onOpenCase: (caseId: string) => void;
  /** Phần kiểm tra công nợ dưới thẻ; chỉ gọi khi phiếu đã có khoản phải thu. */
  renderDebt?: (
    item: GarageCaseAnswerCase,
    control: GarageCaseChatControl,
  ) => React.ReactNode;
}

/** Chat nổi hỏi về phiếu dịch vụ ở mọi trạng thái, theo biển số, số phiếu, số tiền hoặc tên khách. */
export const GarageCaseQuestionChat: React.FC<GarageCaseQuestionChatProps> = ({
  api,
  onOpenCase,
  renderDebt,
}) => {
  const { t } = useV2Translation();
  const tq = (key: string, params?: Record<string, string | number>) =>
    t(`v2.garageCases.question.${key}`, params);
  const { isMobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const { entries, ask, resend, asking } = useV2QuestionChat({
    ask: api.ask,
    errorText: tq("error"),
  });

  /** Trên điện thoại chat che hết màn hình nên đóng lại trước khi mở drawer. */
  const hide = () => {
    if (isMobile) setOpen(false);
  };

  const renderAnswer = (
    answer: GarageCaseAnswer,
    entry: V2QuestionChatEntry<GarageCaseAnswer>,
  ) => {
    if (answer.type === "NOT_FOUND")
      return <V2ChatBubble>{tq("notFound")}</V2ChatBubble>;
    if (answer.type === "CASE") {
      const item = answer.case;
      const debt =
        item.outstandingAmount !== null &&
        renderDebt?.(item, {
          hide,
          refresh: () => {
            setOpen(true);
            resend(entry);
          },
        });
      return (
        <>
          <V2ChatBubble plain>
            <GarageCaseAnswerCard
              item={item}
              onOpenCase={(id) => {
                hide();
                onOpenCase(id);
              }}
            />
          </V2ChatBubble>
          {debt && <V2ChatBubble plain>{debt}</V2ChatBubble>}
        </>
      );
    }
    const shown = answer.choices.length;
    return (
      <V2ChatChoices
        message={tq(answer.total > shown ? "chooseMore" : "choose", {
          total: formatNumber(answer.total),
          shown,
        })}
        disabled={asking}
        choices={answer.choices.map((c) => ({
          key: c.caseId,
          label: [c.caseCode, c.licensePlate].filter(Boolean).join(" · "),
          description: [
            debtMatchText(t, c.matchedBy, c.voucherCodes),
            c.customerName,
            c.statusName,
            formatIsoDateForDisplay(c.day),
          ]
            .filter(Boolean)
            .join(" · "),
          onSelect: () => ask(c.caseCode, c.caseCode, c.caseId),
        }))}
      />
    );
  };

  return (
    <V2QuestionChat
      open={open}
      onOpenChange={setOpen}
      title={tq("title")}
      subtitle={tq("subtitle")}
      launcherLabel={tq("launcher")}
      launcherAbovePagination
      greeting={tq("greeting")}
      placeholder={tq("placeholder")}
      sendLabel={tq("send")}
      busyLabel={tq("checking")}
      entries={entries}
      busy={asking}
      onAsk={ask}
      renderAnswer={renderAnswer}
    />
  );
};
GarageCaseQuestionChat.displayName = "GarageCaseQuestionChat";
