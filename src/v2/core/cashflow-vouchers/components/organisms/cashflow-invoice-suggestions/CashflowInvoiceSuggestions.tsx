import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { V2SearchInput } from "@/v2/shared/components/molecules/v2-search-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../cashflow-vouchers.locale";
import type { CashflowInvoiceSuggestionsProps } from "./CashflowInvoiceSuggestions.type";

/** Ô tìm hóa đơn để gắn: để trống là gợi ý kèm điểm và lý do, gõ là tìm. */
export const CashflowInvoiceSuggestions: React.FC<
  CashflowInvoiceSuggestionsProps
> = ({ suggestions, loading, linking, onLink, search, onSearchChange }) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.cashflowVouchers.invoiceLinks.${key}`, v);
  const searching = search.trim() !== "";
  const emptyKey = searching ? "notFound" : "noSuggestions";

  return (
    <div className="flex flex-col gap-2">
      <V2SearchInput
        className="sm:w-full sm:focus-within:w-full lg:w-full"
        inputClassName="h-11 text-[16px] sm:h-9 sm:text-sm"
        value={search}
        placeholder={k("searchPlaceholder")}
        onChange={onSearchChange}
      />
      <V2Text as="p" color="muted" className="text-xs sm:hidden">
        {k("searchFields", { fields: k("searchPlaceholder") })}
      </V2Text>
      <V2Text as="p" weight="medium">
        {k(searching ? "results" : "suggestions")}
      </V2Text>
      {loading || !suggestions.length ? (
        <V2Text as="p" color="muted">
          {k(loading ? "loadingSuggestions" : emptyKey)}
        </V2Text>
      ) : (
        <ul className="flex max-h-72 flex-col divide-y divide-border overflow-y-auto">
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
                      item.invoiceDirection &&
                        k(`direction.${item.invoiceDirection}`),
                      item.partnerName,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </V2Text>
                  {item.score > 0 && (
                    <V2Text as="span" color="muted">
                      {[
                        k("score", { score: item.score }),
                        ...item.reasons.map((reason) => k(`reason.${reason}`)),
                      ].join(" · ")}
                    </V2Text>
                  )}
                </div>
                <V2Button
                  variant="outline"
                  size="sm"
                  className="min-h-11 shrink-0 sm:min-h-0"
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
      )}
    </div>
  );
};
CashflowInvoiceSuggestions.displayName = "CashflowInvoiceSuggestions";
