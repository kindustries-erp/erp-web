import * as React from "react";
import { V2Button, V2ChatBubble } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  debtCaseNeedsAction,
  formatDiagnosisDate,
  sortDebtDiagnosisCases,
} from "../../../domain/rules/debtDiagnosis.rule";
import type {
  DebtDiagnosisAnswer,
  DebtDiagnosisConfirmInput,
  DebtDiagnosisReceiptSource,
} from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisCaseCard } from "./DebtDiagnosisCaseCard";

export interface DebtDiagnosisAnswerViewProps {
  answer: DebtDiagnosisAnswer;
  disabled?: boolean;
  onAsk: (question: string) => void;
  onConfirm: (input: DebtDiagnosisConfirmInput) => void;
  onRemove: (confirmationId: string) => void;
  onCreateReceipt?: (source: DebtDiagnosisReceiptSource) => void;
}

/** Câu trả lời: danh sách xe để chọn, hoặc dòng tóm tắt và bảng kiểm từng phiếu (phiếu cần xử lý đứng trước). */
export const DebtDiagnosisAnswerView: React.FC<
  DebtDiagnosisAnswerViewProps
> = ({ answer, disabled, onAsk, onConfirm, onRemove, onCreateReceipt }) => {
  const { t } = useV2Translation();
  if (answer.type === "NOT_FOUND") {
    return <V2ChatBubble>{t("v2.debts.diagnosis.notFound")}</V2ChatBubble>;
  }
  if (answer.type === "CHOICES") {
    return (
      <>
        <V2ChatBubble>
          {t("v2.debts.diagnosis.choose", {
            count: answer.total,
            shown: answer.choices.length,
          })}
        </V2ChatBubble>
        <V2ChatBubble plain>
          <div className="flex flex-col gap-2">
            {answer.choices.map((c) => (
              <V2Button
                key={c.key}
                variant="outline"
                fullWidth
                disabled={disabled}
                onClick={() => onAsk(c.query)}
                className="h-auto min-h-11 justify-between gap-2 py-2 text-left whitespace-normal"
              >
                {`${c.licensePlate ?? c.query} · ${c.customerName ?? ""} · ${formatAmount(c.outstanding)}`}
              </V2Button>
            ))}
          </div>
        </V2ChatBubble>
      </>
    );
  }
  const { coverage } = answer;
  const cases = sortDebtDiagnosisCases(answer.cases);
  const todo = cases.filter(debtCaseNeedsAction).length;
  return (
    <>
      <V2ChatBubble data-testid="debt-diagnosis-summary">
        {t("v2.debts.diagnosis.summary", {
          subject: answer.licensePlate ?? answer.customerName ?? "",
          amount: formatAmount(answer.outstanding),
          count: cases.length,
          todo,
          done: cases.length - todo,
        })}
      </V2ChatBubble>
      {cases.map((item) => (
        <V2ChatBubble key={item.caseId} plain>
          <DebtDiagnosisCaseCard
            item={item}
            disabled={disabled}
            onConfirm={onConfirm}
            onRemove={onRemove}
            onCreateReceipt={onCreateReceipt}
          />
        </V2ChatBubble>
      ))}
      <V2ChatBubble className="text-xs text-muted-fg">
        {[
          t("v2.debts.diagnosis.coverage", {
            bank: formatDiagnosisDate(coverage.bankTo) || "–",
            cash: formatDiagnosisDate(coverage.cashTo) || "–",
          }),
          answer.omittedCases > 0 &&
            t("v2.debts.diagnosis.omitted", { count: answer.omittedCases }),
        ]
          .filter(Boolean)
          .join("\n")}
      </V2ChatBubble>
    </>
  );
};
DebtDiagnosisAnswerView.displayName = "DebtDiagnosisAnswerView";
