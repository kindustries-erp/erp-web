import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../cashflow-vouchers.locale";
import type { CashflowInvoiceSuggestionsProps } from "./CashflowInvoiceSuggestions.type";

/** Hóa đơn gợi ý cho một dòng tiền, kèm điểm và lý do. */
export const CashflowInvoiceSuggestions: React.FC<
  CashflowInvoiceSuggestionsProps
> = ({ suggestions, loading, linking, onLink }) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowVouchers.invoiceLinks.${key}`, v);

  if (loading || !suggestions.length) {
    return (
      <V2Text as="p" color="muted">
        {k(loading ? "loadingSuggestions" : "noSuggestions")}
      </V2Text>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border">
      {suggestions.map((item) => {
        const name = item.invoiceNo || item.code;
        return (
          <li
            key={item.invoiceId}
            className="flex items-start justify-between gap-2 py-2"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <V2Text as="span" weight="medium">
                {[name, formatAmount(item.amount)].join(" · ")}
              </V2Text>
              <V2Text as="span" color="muted">
                {[
                  item.issueDate?.slice(0, 10),
                  k("score", { score: item.score }),
                  ...item.reasons.map((reason) => k(`reason.${reason}`)),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </V2Text>
            </div>
            <V2Button
              variant="outline"
              size="sm"
              disabled={linking}
              aria-label={`${k("link")} ${name}`}
              onClick={() => onLink(item.invoiceId)}
            >
              {k("link")}
            </V2Button>
          </li>
        );
      })}
    </ul>
  );
};
CashflowInvoiceSuggestions.displayName = "CashflowInvoiceSuggestions";
