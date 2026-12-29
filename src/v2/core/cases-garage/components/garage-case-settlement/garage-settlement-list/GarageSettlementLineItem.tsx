import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatDebtInvoiceMoney as money } from "../../garage-case-debt-invoices";
import {
  settlementAction,
  settlementPartyLabel,
} from "../garageCaseSettlement.helper";
import type { GarageSettlementLine } from "../garageCaseSettlement.type";
import {
  GarageSettlementLineSteps,
  type GarageSettlementLineStepsProps,
} from "./GarageSettlementLineSteps";

const KEY = "v2.garageCaseSettlement";

export interface GarageSettlementLineItemProps extends GarageSettlementLineStepsProps {
  onAction: (line: GarageSettlementLine) => void;
}

/** Một khoản phải thu hoặc phải trả: tiền, sao kê, hóa đơn và một nút cho việc còn thiếu. */
export function GarageSettlementLineItem({
  line,
  onAction,
  ...steps
}: GarageSettlementLineItemProps) {
  const { t } = useV2Translation();
  const k = (key: string, options?: Record<string, unknown>) =>
    t(`${KEY}.${key}`, options);
  const party = settlementPartyLabel(line, t);
  const stock = line.kind === "STOCK";
  const action = settlementAction(line, steps.permissions);
  const actionLabel = k(
    action === "PAY" ? `action.PAY.${line.direction}` : "action.COMPLETE",
  );
  const warnings = [
    ...line.reviewReasons.map((r) =>
      t(`v2.garageCaseDebtInvoices.review.${r}`),
    ),
    ...line.crossStatements.map((c) =>
      t("v2.garageCaseDebtInvoices.crossStatement", {
        statement: c.statementCode,
        invoice: c.invoiceCode,
      }),
    ),
  ];

  return (
    <li
      className="border-b border-border px-3 py-3 last:border-b-0"
      data-testid={`settlement-${line.debtId}`}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 md:grid-cols-[minmax(0,1fr)_auto_7rem]">
        <V2Text variant="body-sm" weight="semibold" className="break-words">
          {party}
        </V2Text>
        <V2Text variant="body-sm" className="tabular-nums">
          {`${k(`due.${line.direction}`)} ${money(line.originalAmount)}`}
        </V2Text>
        {action ? (
          <V2Button
            type="button"
            size="sm"
            className="col-span-2 min-h-11 md:col-span-1 md:min-h-0"
            aria-label={`${actionLabel}: ${party}`}
            onClick={() => onAction(line)}
          >
            {actionLabel}
          </V2Button>
        ) : (
          (stock || line.todo.length === 0) && (
            <V2Badge
              size="sm"
              variant={stock ? "secondary" : "success"}
              className="col-span-2 justify-self-start md:col-span-1 md:justify-self-end"
            >
              {k(stock ? "invoice.stock" : "action.done")}
            </V2Badge>
          )
        )}
      </div>

      {!stock && <GarageSettlementLineSteps line={line} {...steps} />}
      {warnings.map((text) => (
        <V2Text key={text} variant="caption" className="pt-1 text-warning">
          {text}
        </V2Text>
      ))}
    </li>
  );
}
