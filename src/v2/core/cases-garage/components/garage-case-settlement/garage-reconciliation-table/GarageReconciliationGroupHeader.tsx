import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import {
  settlementAction,
  settlementPartyLabel,
} from "../garageCaseSettlement.helper";
import type {
  GarageSettlementLine,
  GarageSettlementPermissions,
} from "../garageCaseSettlement.type";
import type { GarageReconciliationGroup } from "../garageReconciliation.type";

const KEY = "v2.garageCaseSettlement";

export interface GarageReconciliationGroupHeaderProps {
  group: GarageReconciliationGroup;
  permissions: GarageSettlementPermissions;
  onAction: (line: GarageSettlementLine) => void;
}

/** Đầu nhóm: bên nợ, số phải thu chi, đã thu chi, còn thiếu gì, và một nút cho việc còn thiếu. */
export function GarageReconciliationGroupHeader({
  group,
  permissions,
  onAction,
}: GarageReconciliationGroupHeaderProps) {
  const { t } = useV2Translation();
  const k = (key: string) => t(`${KEY}.${key}`);
  const { line, direction } = group;
  const party = line
    ? settlementPartyLabel(line, t)
    : k(`reconcile.group.${group.kind}`);
  const action = line && settlementAction(line, permissions);
  const actionLabel = k(
    action === "PAY" ? `action.PAY.${direction}` : "action.COMPLETE",
  );
  const figures = [
    group.due !== null && {
      label: k(`due.${direction}`),
      value: group.due,
    },
    group.kind !== "INVOICE" && {
      label: k(`reconcile.settled.${direction}`),
      value: group.settled,
    },
    group.invoiced !== null && {
      label: k("reconcile.invoiced"),
      value: group.invoiced,
    },
    group.remaining > 0 && {
      label: k(`reconcile.remaining.${direction}`),
      value: group.remaining,
      missing: true,
    },
    group.missingInvoice > 0 && {
      label: k("reconcile.missingInvoice"),
      value: group.missingInvoice,
      missing: true,
    },
  ].filter((f) => !!f);
  const warnings = line
    ? [
        ...line.reviewReasons.map((r) =>
          t(`v2.garageCaseDebtInvoices.review.${r}`),
        ),
        ...line.crossStatements.map((c) =>
          t("v2.garageCaseDebtInvoices.crossStatement", {
            statement: c.statementCode,
            invoice: c.invoiceCode,
          }),
        ),
      ]
    : [];

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-1 font-normal"
      data-testid={`settlement-${group.key}`}
    >
      <div className="min-w-0">
        <V2Text variant="body-sm" weight="semibold" className="break-words">
          {party}
        </V2Text>
        <div className="flex flex-wrap gap-x-3">
          {figures.map(({ label, value, ...f }) => (
            <V2Text
              key={label}
              variant="caption"
              color={"missing" in f ? "destructive" : "muted"}
              weight={"missing" in f ? "semibold" : "normal"}
              className="tabular-nums"
            >
              {`${label} ${money(value)}`}
            </V2Text>
          ))}
        </div>
        {warnings.map((text) => (
          <V2Text key={text} variant="caption" className="text-warning">
            {text}
          </V2Text>
        ))}
      </div>
      {line && action && (
        <V2Button
          type="button"
          size="sm"
          className="min-h-11 w-full md:min-h-0 md:w-auto"
          aria-label={`${actionLabel}: ${party}`}
          onClick={() => onAction(line)}
        >
          {actionLabel}
        </V2Button>
      )}
    </div>
  );
}
