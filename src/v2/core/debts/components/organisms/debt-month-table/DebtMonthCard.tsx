import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtMonthAmount } from "../../../domain/rules/debtMonths.rule";
import type { DebtMonth } from "../../../domain/types/debtAnalytics.types";

export type DebtMonthSides = Pick<DebtMonth, "receivable" | "payable">;

interface DebtMonthCardProps extends DebtMonthSides {
  title: string;
}

/** Một tháng (hoặc dòng tổng) trên mobile: số phát sinh từng chiều, dưới là phần còn lại theo bên. */
export const DebtMonthCard: React.FC<DebtMonthCardProps> = ({
  title,
  receivable,
  payable,
}) => {
  const { t } = useV2Translation();
  const { unclassified, ...payableParts } = payable.remainingBy;
  const line = (key: string, amount: number, main = false) => (
    <span key={key} className="flex items-baseline justify-between gap-2">
      <V2Text as="span" variant="body-sm" color={main ? undefined : "muted"}>
        {t(`v2.debts.monthTable.${key}`)}
      </V2Text>
      <V2Text
        as="span"
        variant={main ? undefined : "body-sm"}
        weight={main ? "semibold" : undefined}
        className="tabular-nums"
      >
        {formatDebtMonthAmount(amount)}
      </V2Text>
    </span>
  );
  const side = (key: string, amount: number, parts: Record<string, number>) => (
    <span className="flex flex-col gap-1 border-t border-border pt-2">
      {line(key, amount, true)}
      {Object.entries(parts).map(([part, left]) => line(part, left))}
    </span>
  );

  return (
    <span className="flex w-full flex-col gap-2">
      <span className="flex items-baseline justify-between gap-2">
        <V2Text as="span" weight="semibold">
          {title}
        </V2Text>
        <V2Text as="span" variant="body-sm" color="muted">
          {t("v2.debts.overview.cases", { count: receivable.caseCount })}
        </V2Text>
      </span>
      {side("receivable", receivable.total, receivable.remainingBy)}
      {side("payable", payable.total, payableParts)}
      {unclassified > 0 && (
        <V2Text as="span" variant="caption" color="muted">
          {t("v2.debts.monthTable.unclassified", {
            amount: formatDebtMonthAmount(unclassified),
          })}
        </V2Text>
      )}
    </span>
  );
};
