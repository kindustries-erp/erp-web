import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { debtPartyDue } from "../../../domain/rules/debtDiagnosis.rule";
import type { DebtDiagnosisPartyResult } from "../../../domain/types/debtDiagnosis.types";

/** Ba số đặt cạnh nhau để so: phải thu, đã thu, còn thiếu (hoặc thu dư). */
export const DebtDiagnosisAmounts: React.FC<{
  result: DebtDiagnosisPartyResult;
}> = ({ result }) => {
  const { t } = useV2Translation();
  const due = debtPartyDue(result);
  const over = due < -1;
  const cells = [
    { key: "expected", value: result.expected, className: "" },
    { key: "paid", value: result.paid, className: "" },
    {
      key: over ? "over" : "due",
      value: Math.abs(due),
      className: over
        ? "text-warn-fg"
        : due > 1
          ? "text-down-fg"
          : "text-up-fg",
    },
  ];
  return (
    <div
      className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-2"
      data-testid="debt-diagnosis-amounts"
    >
      {cells.map((cell) => (
        <div key={cell.key} className="flex min-w-0 flex-col">
          <V2Text as="span" className="text-xs text-muted-fg">
            {t(`v2.debts.diagnosis.amounts.${cell.key}`)}
          </V2Text>
          <V2Text
            as="span"
            className={cn("text-sm font-semibold tabular-nums", cell.className)}
          >
            {formatAmount(cell.value)}
          </V2Text>
        </div>
      ))}
    </div>
  );
};
DebtDiagnosisAmounts.displayName = "DebtDiagnosisAmounts";
