import { useState } from "react";
import {
  amountForStatement,
  canPickInvoice,
  createSettlementDraft,
  settlementDraftError,
  settlementSources,
  toSettleRequest,
  type GarageSettlementDraft,
  type GarageSettlementLine,
  type GarageSettlementPermissions,
  type GarageSettlementSource,
  type GarageSettlementStatement,
} from "@/v2/core/cases-garage";
import { toIsoDate } from "@/v2/shared/components/molecules/v2-date-picker";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useDebtInvoiceCandidatesQuery } from "../../api/queries/useCaseDebtInvoices";
import { useSettlementStatementsQuery } from "../../api/queries/useCaseSettlement";
import { useSettlementCommand } from "./useSettlementCommand";

const FIRST_STATEMENTS = { search: "", page: 1, pageSize: 10 };
const FIRST_INVOICES = { search: "", page: 1, pageSize: 20 };

/** Lựa chọn trong cửa sổ Thu, Chi, Bổ sung và hai danh sách để chọn. */
export function useGarageCaseSettleDialog(
  caseId: string,
  line: GarageSettlementLine,
  permissions: GarageSettlementPermissions,
  onClose: () => void,
) {
  const { t } = useV2Translation();
  const [draft, setDraft] = useState(() =>
    createSettlementDraft(line, permissions, toIsoDate(new Date())),
  );
  const [statementQuery, setStatementQuery] = useState(FIRST_STATEMENTS);
  const [invoiceQuery, setInvoiceQuery] = useState(FIRST_INVOICES);
  const { source } = draft;
  const picksInvoice = canPickInvoice(line, permissions);

  const statements = useSettlementStatementsQuery(
    caseId,
    line.debtId,
    {
      ...useV2DebouncedValue(statementQuery),
      ...(source.kind === "VOUCHER" ? { voucherId: source.voucher.id } : {}),
    },
    source.kind === "STATEMENT" || source.kind === "VOUCHER",
  );
  const invoices = useDebtInvoiceCandidatesQuery(
    caseId,
    line.debtId,
    useV2DebouncedValue(invoiceQuery),
    picksInvoice,
  );

  const error = settlementDraftError(draft, line, t);
  const { submit, ...command } = useSettlementCommand(
    caseId,
    error
      ? null
      : { kind: "settle", request: toSettleRequest(draft, line.debtId) },
    "saved",
    onClose,
  );
  const change = (patch: Partial<GarageSettlementDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  return {
    draft,
    change,
    sources: settlementSources(line, permissions),
    /** Đổi nguồn tiền: bỏ dòng đã chọn, vì dòng dùng được ở nguồn này chưa chắc dùng được ở nguồn kia. */
    changeSource: (next: GarageSettlementSource) => {
      change({ source: next, statement: null, amount: line.outstanding });
      setStatementQuery(FIRST_STATEMENTS);
    },
    selectStatement: (statement: GarageSettlementStatement) =>
      change({
        statement,
        ...(source.kind === "STATEMENT"
          ? { amount: amountForStatement(line, statement) }
          : {}),
      }),
    statements: {
      data: statements.data,
      loading: statements.isPending,
      failed: Boolean(statements.error && !statements.data),
      query: statementQuery,
      onQueryChange: setStatementQuery,
    },
    invoices: picksInvoice
      ? {
          data: invoices.data,
          loading: invoices.isPending,
          failed: Boolean(invoices.error && !invoices.data),
          query: invoiceQuery,
          onQueryChange: setInvoiceQuery,
        }
      : null,
    command: { ...command, error, onSave: submit },
  };
}
