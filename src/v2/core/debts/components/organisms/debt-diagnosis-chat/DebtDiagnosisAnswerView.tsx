import type * as React from "react";
import { V2ChatBubble, V2ChatChoices } from "@/v2/shared/components";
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
import { debtMatchText } from "../../../domain/rules/debtDiagnosisMatch.rule";
import { DebtDiagnosisCaseCard } from "./DebtDiagnosisCaseCard";
import { DebtDiagnosisNoDebt } from "./DebtDiagnosisNoDebt";

export interface DebtDiagnosisAnswerViewProps {
  answer: DebtDiagnosisAnswer;
  disabled?: boolean;
  onAsk: (question: string, label?: string, caseId?: string) => void;
  onConfirm: (input: DebtDiagnosisConfirmInput) => void;
  onRemove: (confirmationId: string) => void;
  onCreateReceipt?: (source: DebtDiagnosisReceiptSource) => void;
}

const joinText = (...parts: (string | null)[]) =>
  parts.filter(Boolean).join(" · ");

/** Câu trả lời: danh sách xe hoặc phiếu để chọn, hoặc dòng tóm tắt và bảng kiểm từng phiếu (phiếu cần xử lý đứng trước). */
export const DebtDiagnosisAnswerView: React.FC<
  DebtDiagnosisAnswerViewProps
> = ({ answer, disabled, onAsk, onConfirm, onRemove, onCreateReceipt }) => {
  const { t } = useV2Translation();
  if (answer.type === "NOT_FOUND") {
    return <V2ChatBubble>{t("v2.debts.diagnosis.notFound")}</V2ChatBubble>;
  }
  if (answer.type === "NO_DEBT") return <DebtDiagnosisNoDebt answer={answer} />;
  if (answer.type === "CHOICES") {
    const byCase = answer.choices.some((c) => c.match);
    return (
      <V2ChatChoices
        message={t(`v2.debts.diagnosis.${byCase ? "chooseCase" : "choose"}`, {
          count: answer.total,
          shown: answer.choices.length,
        })}
        disabled={disabled}
        choices={answer.choices.map(({ match, ...c }) =>
          match
            ? {
                key: c.key,
                label: joinText(match.caseCode, c.licensePlate),
                description: joinText(
                  debtMatchText(t, match.matchedBy, match.voucherCodes),
                  c.outstanding > 0
                    ? t("v2.debts.diagnosis.owes", {
                        amount: formatAmount(c.outstanding),
                      })
                    : t("v2.debts.diagnosis.paidUp"),
                ),
                onSelect: () =>
                  onAsk(match.caseCode, match.caseCode, match.caseId),
              }
            : {
                key: c.key,
                label: `${c.licensePlate ?? c.query} · ${c.customerName ?? ""} · ${formatAmount(c.outstanding)}`,
                onSelect: () => onAsk(c.query),
              },
        )}
      />
    );
  }
  const { coverage } = answer;
  const cases = sortDebtDiagnosisCases(answer.cases);
  const todo = cases.filter(debtCaseNeedsAction).length;
  return (
    <>
      <V2ChatBubble data-testid="debt-diagnosis-summary">
        {t("v2.debts.diagnosis.summary", {
          subject: joinText(
            cases.length === 1 ? cases[0].caseCode : null,
            answer.licensePlate ?? answer.customerName,
          ),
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
