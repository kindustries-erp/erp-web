import {
  GarageCaseFinancialsView,
  type GarageCaseDocumentRef,
} from "@/v2/core/cases-garage";
import {
  useCaseFinancialSummaryQuery,
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../../api/queries/useCaseDetailQueries";

export interface GarageCaseFinancialsPanelProps {
  caseId: string;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
}

/** Tải số liệu tài chính khi tab được mở. */
export function GarageCaseFinancialsPanel({
  caseId,
  onOpenDocument,
}: GarageCaseFinancialsPanelProps) {
  const summary = useCaseFinancialSummaryQuery(caseId);
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);
  const queries = [summary, settlements, invoices];

  return (
    <GarageCaseFinancialsView
      summary={summary.data}
      settlements={settlements.data?.items}
      invoices={invoices.data?.items}
      loading={queries.some((query) => query.isPending)}
      failed={queries.some((query) => query.error && !query.data)}
      onOpenDocument={onOpenDocument}
    />
  );
}
