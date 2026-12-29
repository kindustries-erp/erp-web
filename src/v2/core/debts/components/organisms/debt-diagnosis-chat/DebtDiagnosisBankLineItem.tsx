import * as React from "react";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
  V2Button,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import { formatDiagnosisDate } from "../../../domain/rules/debtDiagnosis.rule";
import { isDebtLineUnused } from "../../../domain/rules/debtDiagnosisReceipt.rule";
import type { DebtDiagnosisBankLine } from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisDocLink } from "./DebtDiagnosisDocLink";

export interface DebtDiagnosisBankLineItemProps {
  line: DebtDiagnosisBankLine;
  disabled?: boolean;
  onConfirm: () => void;
  onRemove: () => void;
  /** Không truyền khi người dùng không có quyền tạo phiếu thu. */
  onCreateReceipt?: () => void;
}

/** Dòng sao kê có thể là tiền của khách: người gửi, nội dung, dấu hiệu khớp và nút xác nhận. */
export const DebtDiagnosisBankLineItem: React.FC<
  DebtDiagnosisBankLineItemProps
> = ({ line, disabled, onConfirm, onRemove, onCreateReceipt }) => {
  const { t } = useV2Translation();
  const { confirmation } = line;
  const createReceipt = isDebtLineUnused(line) ? onCreateReceipt : undefined;
  return (
    <div
      className="ml-6 flex flex-col gap-1.5 rounded-lg border border-border p-2"
      data-testid={`debt-diagnosis-line-${line.id}`}
    >
      <div className="flex flex-wrap items-baseline gap-x-2">
        <V2Text as="span" className="flex-1 text-sm font-semibold tabular-nums">
          {formatAmount(line.amount)}
        </V2Text>
        <V2Text as="span" className="shrink-0 text-xs text-muted-fg">
          {formatDiagnosisDate(line.date)}
        </V2Text>
        <DebtDiagnosisDocLink
          kind="bankLine"
          id={line.id}
          label={line.code ?? formatDiagnosisDate(line.date)}
          className="shrink-0 text-xs"
        >
          {t("v2.debts.diagnosis.viewBankLine")}
        </DebtDiagnosisDocLink>
      </div>
      <V2Text as="span" className="text-xs">
        {line.senderName ?? t("v2.debts.diagnosis.noSender")}
      </V2Text>
      {line.description && (
        <V2Text as="span" className="text-xs text-muted-fg" truncate={2}>
          {line.description}
        </V2Text>
      )}
      <div className="flex flex-wrap gap-1">
        {line.signals.map((signal) => (
          <V2Badge
            key={signal}
            size={V2BadgeSize.XS}
            variant={
              signal === "OTHER_PLATE"
                ? V2BadgeVariant.WARNING
                : V2BadgeVariant.OUTLINE
            }
          >
            {t(`v2.debts.diagnosis.signals.${signal}`)}
          </V2Badge>
        ))}
      </div>
      {line.usedByCaseCodes.length > 0 && (
        <V2Text as="span" className="text-xs text-warn-fg">
          {t("v2.debts.diagnosis.usedBy", {
            codes: line.usedByCaseCodes.join(", "),
            amount: formatAmount(line.available),
          })}
        </V2Text>
      )}
      {line.usedByCaseCodes.length === 0 && line.receiptCodes.length > 0 && (
        <V2Text as="span" className="text-xs text-warn-fg">
          {t("v2.debts.diagnosis.hasReceipt", {
            codes: line.receiptCodes.join(", "),
          })}
        </V2Text>
      )}
      {confirmation && (
        <div className="flex items-center justify-between gap-2">
          <V2Text as="span" className="min-w-0 text-xs text-up-fg">
            {t("v2.debts.diagnosis.confirmed", {
              name: confirmation.byName ?? "",
              date: formatDiagnosisDate(confirmation.at),
            })}
          </V2Text>
          <V2Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={onRemove}
            className="min-h-11 shrink-0 sm:min-h-0"
          >
            {t("v2.debts.diagnosis.remove")}
          </V2Button>
        </div>
      )}
      {createReceipt && (
        <V2Button
          size="sm"
          disabled={disabled}
          onClick={createReceipt}
          className="min-h-11 sm:min-h-0"
        >
          {t("v2.debts.diagnosis.createReceipt")}
        </V2Button>
      )}
      {!confirmation && !createReceipt && (
        <V2Button
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={onConfirm}
          className="min-h-11 sm:min-h-0"
        >
          {t("v2.debts.diagnosis.confirm")}
        </V2Button>
      )}
    </div>
  );
};
DebtDiagnosisBankLineItem.displayName = "DebtDiagnosisBankLineItem";
