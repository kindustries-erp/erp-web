import type * as React from "react";
import {
  formatIsoDateForDisplay,
  V2ChatBubble,
  V2ChatChoices,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import { answerLineCode } from "../../../domain/rules/cashflowQuestion.rule";
import type { CashflowAnswer } from "../../../domain/types/cashflowQuestion.types";
import { CashflowAnswerCard } from "./CashflowAnswerCard";

export interface CashflowAnswerViewProps {
  answer: CashflowAnswer;
  disabled?: boolean;
  onAsk: (question: string, label?: string) => void;
  onOpenDetail: (id: string) => void;
}

/** Câu trả lời: không thấy, danh sách dòng để chọn, hoặc thẻ một dòng tiền. */
export const CashflowAnswerView: React.FC<CashflowAnswerViewProps> = ({
  answer,
  disabled,
  onAsk,
  onOpenDetail,
}) => {
  const { t } = useV2Translation();
  if (answer.type === "NOT_FOUND") {
    return (
      <V2ChatBubble>{t("v2.cashflowVouchers.question.notFound")}</V2ChatBubble>
    );
  }
  if (answer.type === "LINE") {
    return (
      <V2ChatBubble plain>
        <CashflowAnswerCard line={answer.line} onOpenDetail={onOpenDetail} />
      </V2ChatBubble>
    );
  }
  const shown = answer.choices.length;
  return (
    <V2ChatChoices
      message={t(
        answer.total > shown
          ? "v2.cashflowVouchers.question.chooseMore"
          : "v2.cashflowVouchers.question.choose",
        { total: formatNumber(answer.total), shown },
      )}
      disabled={disabled}
      choices={answer.choices.map((c) => ({
        key: c.id,
        label: `${formatIsoDateForDisplay(c.transDate)} · ${t(`v2.cashflowVouchers.question.direction.${c.direction}`)} ${formatAmount(c.amount)}`,
        description: [c.partnerName, answerLineCode(c)]
          .filter(Boolean)
          .join(" · "),
        onSelect: () => onAsk(c.voucherCode, answerLineCode(c)),
      }))}
    />
  );
};
CashflowAnswerView.displayName = "CashflowAnswerView";
