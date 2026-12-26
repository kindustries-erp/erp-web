import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  formatDiagnosisDate,
  isDebtReceiptUnlinked,
} from "../../../domain/rules/debtDiagnosis.rule";
import type { DebtDiagnosisReceipt } from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisDocLink } from "./DebtDiagnosisDocLink";

/** Một phiếu thu đã ghi: mã bấm mở được, ngày, số tiền và tình trạng gắn sao kê. */
export const DebtDiagnosisReceiptItem: React.FC<{
  receipt: DebtDiagnosisReceipt;
}> = ({ receipt: r }) => {
  const { t } = useV2Translation();
  return (
    <div
      className="flex flex-col gap-0.5 pl-6"
      data-testid={`debt-diagnosis-receipt-${r.code}`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2">
        <DebtDiagnosisDocLink
          kind="receipt"
          id={r.id}
          label={r.code}
          className="text-xs font-semibold"
        />
        <V2Text as="span" className="text-xs tabular-nums">
          {[formatDiagnosisDate(r.date), formatAmount(r.amount)]
            .filter(Boolean)
            .join(" · ")}
        </V2Text>
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2">
        <V2Text
          as="span"
          className={
            isDebtReceiptUnlinked(r)
              ? "text-xs text-warn-fg"
              : "text-xs text-muted-fg"
          }
        >
          {t(`v2.debts.diagnosis.evidence.${r.evidence}`, {
            sender: r.bankLine?.senderName ?? t("v2.debts.diagnosis.noSender"),
            date: formatDiagnosisDate(r.bankLine?.date ?? null),
            method: r.method ?? "",
          })}
        </V2Text>
        {r.unallocated > 1 && (
          <V2Text as="span" className="text-xs text-warn-fg">
            {t("v2.debts.diagnosis.unallocated", {
              amount: formatAmount(r.unallocated),
            })}
          </V2Text>
        )}
        {r.bankLine && (
          <DebtDiagnosisDocLink
            kind="bankLine"
            id={r.bankLine.id}
            label={r.bankLine.code ?? formatDiagnosisDate(r.bankLine.date)}
            className="text-xs"
          >
            {t("v2.debts.diagnosis.viewBankLine")}
          </DebtDiagnosisDocLink>
        )}
      </div>
    </div>
  );
};
DebtDiagnosisReceiptItem.displayName = "DebtDiagnosisReceiptItem";
