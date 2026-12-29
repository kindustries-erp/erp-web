import {
  GarageDebtInvoicePickList,
  GarageSettlementModal,
  GarageSettlementStatementPicker,
  type GarageSettlementLine,
  type GarageSettlementPermissions,
} from "@/v2/core/cases-garage";
import { useGarageCaseSettleDialog } from "./GarageCaseSettleDialog.hook";

/** Thu, chi hoặc bổ sung một khoản. Chỉ mount khi mở để mỗi lần mở có lựa chọn mới. */
export function GarageCaseSettleDialog({
  caseId,
  line,
  permissions,
  onClose,
}: {
  caseId: string;
  line: GarageSettlementLine;
  permissions: GarageSettlementPermissions;
  onClose: () => void;
}) {
  const dialog = useGarageCaseSettleDialog(caseId, line, permissions, onClose);
  const { draft, command } = dialog;
  return (
    <GarageSettlementModal
      line={line}
      draft={draft}
      sources={dialog.sources}
      onSourceChange={dialog.changeSource}
      onChange={dialog.change}
      statements={
        <GarageSettlementStatementPicker
          {...dialog.statements}
          selected={draft.statement}
          onSelect={dialog.selectStatement}
        />
      }
      invoicePicker={
        dialog.invoices && (
          <GarageDebtInvoicePickList
            {...dialog.invoices}
            draft={draft.invoices}
            missingAmount={line.missingInvoice}
            disabled={command.saving}
            onChange={(invoices) => dialog.change({ invoices })}
          />
        )
      }
      {...command}
      onClose={onClose}
    />
  );
}
