import type * as React from "react";
import {
  formatIsoDateForDisplay,
  V2Button,
  V2DrawerRowList,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  answerInvoiceLabel,
  answerLineCode,
  CASHFLOW_ANSWER_TONE,
} from "../../../domain/rules/cashflowQuestion.rule";
import type { CashflowAnswerLine } from "../../../domain/types/cashflowQuestion.types";

const TONE_CLASS = {
  ok: "text-up-fg",
  warn: "text-warn-fg",
  muted: "text-muted-fg",
} as const;

export interface CashflowAnswerCardProps {
  line: CashflowAnswerLine;
  onOpenDetail: (id: string) => void;
}

/** Thẻ một dòng tiền: thông tin chính, hóa đơn đã gắn và kết luận. */
export const CashflowAnswerCard: React.FC<CashflowAnswerCardProps> = ({
  line,
  onOpenDetail,
}) => {
  const { t } = useV2Translation();
  const tq = (key: string, params?: Record<string, string>) =>
    t(`v2.cashflowVouchers.question.${key}`, params);

  const invoices = line.invoices
    .map((i) =>
      i.nettedAmount && line.invoices.length > 1
        ? `${answerInvoiceLabel(i)} (${formatAmount(i.nettedAmount)})`
        : answerInvoiceLabel(i),
    )
    .join(", ");
  const facts: [string, string | null][] = [
    ["date", formatIsoDateForDisplay(line.transDate)],
    ["partner", line.partnerName],
    [`source.${line.sourceType}`, line.accountName],
    ["description", line.description],
    [
      "invoices",
      invoices ||
        (line.verdict === "NO_INVOICE_NEEDED" ? null : tq("noInvoice")),
    ],
    ["netted", line.nettedAmount ? formatAmount(line.nettedAmount) : null],
    [
      "garageVouchers",
      line.garageVouchers
        .map((g) => [g.voucherCode, g.licensePlate].filter(Boolean).join(" · "))
        .join(", "),
    ],
  ];

  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
      data-testid="cashflow-question-line"
      data-verdict={line.verdict}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <V2Text as="span" className="font-semibold break-all">
          {answerLineCode(line)}
        </V2Text>
        <V2Text as="span" className="font-semibold tabular-nums">
          {`${tq(`direction.${line.direction}`)} ${formatAmount(line.amount)}`}
        </V2Text>
      </div>
      <V2DrawerRowList
        rows={facts.map(([key, value]) => ({
          key,
          label: tq(key),
          value,
          hidden: !value,
          multiline: key === "description",
        }))}
      />
      <V2Text
        as="p"
        data-testid="cashflow-question-verdict"
        className={cn(
          "rounded-lg bg-muted px-3 py-2 text-sm font-semibold",
          TONE_CLASS[CASHFLOW_ANSWER_TONE[line.verdict]],
        )}
      >
        {tq(`verdict.${line.verdict}`, {
          amount: formatAmount(line.unnettedAmount),
        })}
      </V2Text>
      <V2Button
        variant="outline"
        fullWidth
        className="min-h-11"
        onClick={() => onOpenDetail(line.id)}
      >
        {tq("openDetail")}
      </V2Button>
    </div>
  );
};
CashflowAnswerCard.displayName = "CashflowAnswerCard";
