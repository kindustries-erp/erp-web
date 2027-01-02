import type * as React from "react";
import type { ReconciliationTranslate } from "@/v2/core/reconciliation";
import { V2Badge, V2Text, formatDisplayDate } from "@/v2/shared/components";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { FinanceReconRecord } from "../../../domain/financeRecon.type";
import type { FinanceReconModel } from "../../../domain/financeReconModel.rule";
import { financeVerdictBadge } from "../../../domain/financeReconSheet.rule";

export interface FinanceReconRowCardProps {
  record: FinanceReconRecord;
  model: FinanceReconModel;
  k: ReconciliationTranslate;
}

const codes = (values: (string | undefined)[]) =>
  values.filter(Boolean).join(", ");

/** Tóm tắt chứng từ của hàng đang điền: đã cấn với đâu, còn lại bao nhiêu, vì sao có gợi ý. */
export const FinanceReconRowCard: React.FC<FinanceReconRowCardProps> = ({
  record,
  model,
  k,
}) => {
  const { index } = model;
  const source =
    record.sheet === "statement" && index.sources.get(record.sourceId!);
  const invoice = !source && index.invoices.get(record.invoiceId!);
  const { suggestion } = record;
  const tone = record.direction === "IN" ? "text-success" : "text-destructive";
  const total = source ? source.amount : invoice ? invoice.total : 0;
  const left = source
    ? model.sourceLeft(source)
    : invoice
      ? model.invoiceLeft(invoice)
      : 0;
  const linked = source
    ? codes(
        (model.bySource.get(source.id) ?? []).map(
          (p) => index.invoices.get(p.invoiceId)?.code,
        ),
      )
    : codes(
        (model.byInvoice.get(record.invoiceId!) ?? []).map(
          (p) => index.sources.get(p.sourceId)?.code,
        ),
      );
  const fields: [string, string][] = [
    ["total", formatNumber(total)],
    ["left", formatNumber(left)],
    [source ? "invoices" : "statements", linked],
    source
      ? ["account", source.account]
      : ["elsewhere", invoice ? formatNumber(invoice.elsewhere) : ""],
  ];
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <V2Text as="span" weight="semibold" className={tone}>
          {String(record.cells.code)}
        </V2Text>
        <V2Text as="span" variant="body-sm">
          {formatDisplayDate(String(record.cells.date))}
        </V2Text>
        <V2Text as="span" variant="body-sm">
          {source ? source.counterparty : invoice && invoice.party}
        </V2Text>
        {record.verdict && (
          <V2Badge size="xs" variant={financeVerdictBadge(record)}>
            {k(`page.verdictOf.${record.verdict}`)}
          </V2Badge>
        )}
      </div>
      {source && <V2Text variant="body-sm">{source.description}</V2Text>}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-4">
        {fields.map(([key, value]) => (
          <div key={key} className="min-w-0">
            <V2Text variant="caption" color="muted">
              {k(`page.card.${key}`)}
            </V2Text>
            <V2Text variant="body-sm" truncate className="tabular-nums">
              {value || k("page.card.none")}
            </V2Text>
          </div>
        ))}
      </div>
      {suggestion && (
        <V2Text
          variant="caption"
          color="muted"
          className="border-t border-border pt-1.5"
        >
          {k("page.suggestionHint", {
            amount: formatNumber(suggestion.amount),
            reasons: suggestion.reasons
              .map((r) => k(`page.reasons.${r}`))
              .join(", "),
          })}
        </V2Text>
      )}
    </div>
  );
};
FinanceReconRowCard.displayName = "FinanceReconRowCard";
