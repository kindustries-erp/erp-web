import * as React from "react";
import { V2QuestionChat } from "@/v2/shared/components";
import { useV2QuestionChat } from "@/v2/shared/hooks/useV2QuestionChat";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { CashflowQuestionApi } from "../../../domain/types/cashflowQuestion.types";
import { CashflowAnswerView } from "./CashflowAnswerView";

export interface CashflowQuestionChatProps {
  api: CashflowQuestionApi;
  /** Mở drawer chi tiết dòng tiền. */
  onOpenDetail: (id: string) => void;
}

/** Chat nổi hỏi về dòng tiền: đã gắn hóa đơn nào, đã cấn bao nhiêu. Chỉ đọc. */
export const CashflowQuestionChat: React.FC<CashflowQuestionChatProps> = ({
  api,
  onOpenDetail,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const { entries, ask, asking } = useV2QuestionChat({
    ask: api.ask,
    errorText: t("v2.cashflowVouchers.question.error"),
  });

  /** Trên điện thoại chat che hết màn hình nên đóng lại trước khi mở drawer. */
  const openDetail = (id: string) => {
    if (isMobile) setOpen(false);
    onOpenDetail(id);
  };

  return (
    <V2QuestionChat
      open={open}
      onOpenChange={setOpen}
      title={t("v2.cashflowVouchers.question.title")}
      subtitle={t("v2.cashflowVouchers.question.subtitle")}
      launcherLabel={t("v2.cashflowVouchers.question.launcher")}
      launcherAbovePagination
      greeting={t("v2.cashflowVouchers.question.greeting")}
      placeholder={t("v2.cashflowVouchers.question.placeholder")}
      sendLabel={t("v2.cashflowVouchers.question.send")}
      busyLabel={t("v2.cashflowVouchers.question.checking")}
      entries={entries}
      busy={asking}
      onAsk={ask}
      renderAnswer={(answer) => (
        <CashflowAnswerView
          answer={answer}
          disabled={asking}
          onAsk={ask}
          onOpenDetail={openDetail}
        />
      )}
    />
  );
};
CashflowQuestionChat.displayName = "CashflowQuestionChat";
