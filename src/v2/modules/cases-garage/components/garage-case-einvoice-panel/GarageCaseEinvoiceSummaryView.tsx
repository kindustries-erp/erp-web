import {
  formatGarageMoney,
  type GarageCaseEinvoiceSummary,
} from "@/v2/core/cases-garage";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCaseEinvoice.locale";

export interface GarageCaseEinvoiceSummaryViewProps {
  summary: GarageCaseEinvoiceSummary;
}

/** Người mua và ba số tiền sẽ in trên hóa đơn. */
export function GarageCaseEinvoiceSummaryView({
  summary,
}: GarageCaseEinvoiceSummaryViewProps) {
  const { t } = useV2Translation();
  const tr = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseEinvoice.${key}`, options);
  const buyerDetail = [
    summary.buyerTaxCode && `${tr("taxCode")} ${summary.buyerTaxCode}`,
    summary.buyerAddress,
  ].filter(Boolean);
  const content = [
    tr("lines", { count: summary.lineCount }),
    summary.deductionAmount > 0 &&
      tr("deduction", { amount: formatGarageMoney(summary.deductionAmount) }),
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <V2Text className="text-sm font-medium text-foreground">
          {summary.buyerName}
        </V2Text>
        {buyerDetail.length > 0 && (
          <V2Text variant="caption" color="muted">
            {buyerDetail.join(" · ")}
          </V2Text>
        )}
      </div>
      <div className="flex flex-col gap-1.5 rounded-md bg-muted/40 px-3 py-2.5">
        {(
          [
            ["beforeTax", summary.amountBeforeTax],
            ["tax", summary.taxAmount],
          ] as const
        ).map(([key, value]) => (
          <div key={key} className="flex items-baseline justify-between gap-3">
            <V2Text variant="caption" color="muted">
              {tr(key)}
            </V2Text>
            <V2Text as="span" className="text-xs tabular-nums text-foreground">
              {formatGarageMoney(value)}
            </V2Text>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 border-t border-border/60 pt-1.5">
          <V2Text as="span" className="text-xs font-medium text-foreground">
            {tr("total")}
          </V2Text>
          <V2Text
            as="span"
            className="text-base font-semibold tabular-nums text-foreground"
          >
            {formatGarageMoney(summary.totalAmountWithTax)}
          </V2Text>
        </div>
      </div>
      <V2Text variant="caption" color="muted">
        {content.join(", ")}
      </V2Text>
    </div>
  );
}
