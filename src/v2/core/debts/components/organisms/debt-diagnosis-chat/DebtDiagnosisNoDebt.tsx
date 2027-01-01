import type * as React from "react";
import { V2ChatBubble, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { DebtDiagnosisAnswer } from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisDocLink } from "./DebtDiagnosisDocLink";

export interface DebtDiagnosisNoDebtProps {
  answer: Extract<DebtDiagnosisAnswer, { type: "NO_DEBT" }>;
}

/** Có phiếu dịch vụ khớp câu hỏi nhưng chưa có khoản phải thu: nêu trạng thái và cho mở phiếu. */
export const DebtDiagnosisNoDebt: React.FC<DebtDiagnosisNoDebtProps> = ({
  answer,
}) => {
  const { t } = useV2Translation();
  const { cases, total } = answer;
  const single = total === 1;
  return (
    <V2ChatBubble data-testid="debt-diagnosis-no-debt">
      {single
        ? t("v2.debts.diagnosis.noDebt", {
            code: cases[0].caseCode,
            status: cases[0].statusName,
          })
        : t("v2.debts.diagnosis.noDebtMany", { count: total })}
      <V2Stack gap="xs" className="mt-2">
        {cases.map((c) => (
          <div key={c.caseId} className="flex flex-wrap items-center gap-x-2">
            <DebtDiagnosisDocLink
              kind="case"
              id={c.caseId}
              label={c.caseCode}
              className="text-sm font-semibold"
            />
            {!single && (
              <V2Text as="span" className="text-xs text-muted-fg">
                {[c.licensePlate, c.statusName].filter(Boolean).join(" · ")}
              </V2Text>
            )}
          </div>
        ))}
      </V2Stack>
    </V2ChatBubble>
  );
};
DebtDiagnosisNoDebt.displayName = "DebtDiagnosisNoDebt";
