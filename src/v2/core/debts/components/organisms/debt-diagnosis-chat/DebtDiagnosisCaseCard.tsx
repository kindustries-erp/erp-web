import * as React from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  debtCaseNeedsAction,
  debtInvoiceTone,
  isDebtInvoiceBlocking,
} from "../../../domain/rules/debtDiagnosis.rule";
import type {
  DebtDiagnosisCase,
  DebtDiagnosisConfirmInput,
  DebtDiagnosisReceiptSource,
} from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisDocLink } from "./DebtDiagnosisDocLink";
import { DebtDiagnosisPartyBlock } from "./DebtDiagnosisPartyBlock";
import { DebtDiagnosisStatus } from "./DebtDiagnosisStatus";

export interface DebtDiagnosisCaseCardProps {
  item: DebtDiagnosisCase;
  disabled?: boolean;
  onConfirm: (input: DebtDiagnosisConfirmInput) => void;
  onRemove: (confirmationId: string) => void;
  onCreateReceipt?: (source: DebtDiagnosisReceiptSource) => void;
}

/** Bảng kiểm một phiếu dịch vụ: hóa đơn, rồi phiếu thu và sao kê của từng bên. Phiếu đã xong thì thu gọn. */
export const DebtDiagnosisCaseCard: React.FC<DebtDiagnosisCaseCardProps> = ({
  item,
  disabled,
  onConfirm,
  onRemove,
  onCreateReceipt,
}) => {
  const { t } = useV2Translation();
  const { invoice } = item;
  const needsAction = debtCaseNeedsAction(item);
  const [open, setOpen] = React.useState(needsAction);
  const Chevron = open ? ChevronDown : ChevronRight;
  const amounts = {
    actual: formatAmount(invoice.actual),
    expected: formatAmount(invoice.expected),
    difference: formatAmount(Math.abs(invoice.difference)),
  };
  let state = t("v2.debts.diagnosis.settled");
  let stateClass = "text-up-fg";
  if (item.outstanding > 0) {
    state = t("v2.debts.diagnosis.owes", {
      amount: formatAmount(item.outstanding),
    });
    stateClass = "font-semibold text-down-fg tabular-nums";
  } else if (needsAction) {
    state = t("v2.debts.diagnosis.needsAction");
    stateClass = "font-semibold text-warn-fg";
  }
  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3"
      data-testid={`debt-diagnosis-case-${item.caseCode}`}
      data-needs-action={needsAction}
    >
      <div className="flex items-center gap-1">
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={open}
          aria-label={t(
            open ? "v2.debts.diagnosis.collapse" : "v2.debts.diagnosis.expand",
            { code: item.caseCode },
          )}
          onClick={() => setOpen((v) => !v)}
          className="h-11 w-11 shrink-0 p-0 sm:h-7 sm:w-7"
        >
          <Chevron aria-hidden className="h-4 w-4" />
        </V2Button>
        <DebtDiagnosisDocLink
          kind="case"
          id={item.caseId}
          label={item.caseCode}
          className="min-w-0 justify-start text-sm font-semibold"
          wrapperClassName="flex-1"
        />
        <V2Text as="span" className={`shrink-0 text-sm ${stateClass}`}>
          {state}
        </V2Text>
      </div>
      {open && (
        <>
          <DebtDiagnosisStatus
            tone={debtInvoiceTone(invoice.status)}
            label={t("v2.debts.diagnosis.steps.invoice")}
            testId="debt-diagnosis-invoice"
          >
            {t(`v2.debts.diagnosis.invoice.${invoice.status}`, amounts)}
            {invoice.items.length > 0 && (
              <V2Text
                as="span"
                className="ml-1 inline-flex flex-wrap items-baseline gap-x-2"
              >
                {t("v2.debts.diagnosis.invoiceNumbers")}
                {invoice.items.map((i) => (
                  <DebtDiagnosisDocLink
                    key={i.id}
                    kind={i.source === "V2" ? "invoice" : "invoiceV1"}
                    id={i.id}
                    label={i.invoiceNo}
                    className="text-sm"
                  />
                ))}
              </V2Text>
            )}
          </DebtDiagnosisStatus>
          {isDebtInvoiceBlocking(invoice.status) && (
            <V2Text
              as="p"
              className="rounded-lg border border-border bg-muted p-2 text-sm"
              data-testid="debt-diagnosis-todo"
            >
              <V2Text as="span" className="font-semibold">
                {`${t("v2.debts.diagnosis.todoLabel")}: `}
              </V2Text>
              {t(`v2.debts.diagnosis.todoInvoice.${invoice.status}`, amounts)}
            </V2Text>
          )}
          {Math.abs(item.ledgerDifference) > 1 && (
            <DebtDiagnosisStatus tone="warn">
              {t("v2.debts.diagnosis.ledgerMismatch", {
                amount: formatAmount(Math.abs(item.ledgerDifference)),
              })}
            </DebtDiagnosisStatus>
          )}
          {item.parties.map((result) => (
            <DebtDiagnosisPartyBlock
              key={result.party}
              result={result}
              invoiceStatus={invoice.status}
              disabled={disabled}
              onConfirm={(line) =>
                onConfirm({
                  caseId: item.caseId,
                  managementId: line.id,
                  party: result.party,
                })
              }
              onRemove={onRemove}
              onCreateReceipt={
                onCreateReceipt &&
                ((line) =>
                  onCreateReceipt({
                    case: item,
                    party: result.party,
                    line,
                  }))
              }
            />
          ))}
        </>
      )}
    </div>
  );
};
DebtDiagnosisCaseCard.displayName = "DebtDiagnosisCaseCard";
