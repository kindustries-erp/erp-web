import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import {
  debtBankStep,
  debtBankStepTone,
  debtPartyDue,
  debtPartyTodo,
  debtReceiptStep,
  debtReceiptStepTone,
  isDebtReceiptUnlinked,
} from "../../../domain/rules/debtDiagnosis.rule";
import { isDebtPartyOwing } from "../../../domain/rules/debtDiagnosisReceipt.rule";
import type {
  DebtDiagnosisBankLine,
  DebtDiagnosisInvoiceStatus,
  DebtDiagnosisPartyResult,
} from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisAmounts } from "./DebtDiagnosisAmounts";
import { DebtDiagnosisBankLineItem } from "./DebtDiagnosisBankLineItem";
import { DebtDiagnosisReceiptItem } from "./DebtDiagnosisReceiptItem";
import { DebtDiagnosisStatus } from "./DebtDiagnosisStatus";

export interface DebtDiagnosisPartyBlockProps {
  result: DebtDiagnosisPartyResult;
  invoiceStatus: DebtDiagnosisInvoiceStatus;
  disabled?: boolean;
  onConfirm: (line: DebtDiagnosisBankLine) => void;
  onRemove: (confirmationId: string) => void;
  onCreateReceipt?: (line: DebtDiagnosisBankLine) => void;
}

/** Phần của khách hoặc bảo hiểm: ba số để so, bước phiếu thu, bước sao kê và việc cần làm. */
export const DebtDiagnosisPartyBlock: React.FC<
  DebtDiagnosisPartyBlockProps
> = ({
  result,
  invoiceStatus,
  disabled,
  onConfirm,
  onRemove,
  onCreateReceipt,
}) => {
  const { t } = useV2Translation();
  const createReceipt = isDebtPartyOwing(result) ? onCreateReceipt : undefined;
  const due = debtPartyDue(result);
  const amounts = {
    paid: formatAmount(result.paid),
    found: formatAmount(result.foundAmount),
    due: formatAmount(Math.abs(due)),
    over: formatAmount(Math.abs(due)),
    short: formatAmount(Math.abs(result.difference)),
    count: result.receipts.filter(isDebtReceiptUnlinked).length,
  };
  const receiptStep = debtReceiptStep(result);
  const bankStep = debtBankStep(result, invoiceStatus);
  const todo = debtPartyTodo(result.verdict);
  return (
    <div
      className="flex flex-col gap-2 border-t border-border pt-2"
      data-testid={`debt-diagnosis-party-${result.party}`}
      data-verdict={result.verdict}
    >
      <V2Text as="span" className="text-sm font-semibold">
        {t(`v2.debts.diagnosis.party.${result.party}`)}
      </V2Text>
      <DebtDiagnosisAmounts result={result} />
      {result.verdict !== "NOT_CHECKED" && (
        <>
          <DebtDiagnosisStatus
            tone={debtReceiptStepTone(receiptStep)}
            label={t("v2.debts.diagnosis.steps.receipt")}
            testId="debt-diagnosis-step-receipt"
          >
            {t(`v2.debts.diagnosis.receiptStep.${receiptStep}`, amounts)}
          </DebtDiagnosisStatus>
          {result.receipts.map((r) => (
            <DebtDiagnosisReceiptItem key={r.id} receipt={r} />
          ))}
          <DebtDiagnosisStatus
            tone={debtBankStepTone(bankStep)}
            label={t("v2.debts.diagnosis.steps.bank")}
            testId="debt-diagnosis-step-bank"
          >
            {t(`v2.debts.diagnosis.bankStep.${bankStep}`, amounts)}
          </DebtDiagnosisStatus>
          {result.candidates.length > 0 && (
            <V2Text as="span" className="pl-6 text-xs font-medium">
              {t("v2.debts.diagnosis.candidates")}
            </V2Text>
          )}
          {result.candidates.map((line) => (
            <DebtDiagnosisBankLineItem
              key={line.id}
              line={line}
              disabled={disabled}
              onConfirm={() => onConfirm(line)}
              onCreateReceipt={createReceipt && (() => createReceipt(line))}
              onRemove={() =>
                line.confirmation && onRemove(line.confirmation.id)
              }
            />
          ))}
          {todo && (
            <V2Text
              as="p"
              className="rounded-lg border border-border bg-muted p-2 text-sm"
              data-testid="debt-diagnosis-todo"
            >
              <V2Text as="span" className="font-semibold">
                {`${t("v2.debts.diagnosis.todoLabel")}: `}
              </V2Text>
              {t(`v2.debts.diagnosis.todo.${todo}`, amounts)}
            </V2Text>
          )}
        </>
      )}
    </div>
  );
};
DebtDiagnosisPartyBlock.displayName = "DebtDiagnosisPartyBlock";
