import {
  GarageCaseFinancialsView,
  type GarageCaseDetail,
  type GarageCaseDocumentRef,
} from "@/v2/core/cases-garage";
import {
  useCaseFinancialSummaryQuery,
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../../api/queries/useCaseDetailQueries";
import { GarageCaseVouchersPanel } from "../garage-case-vouchers-panel";

export interface GarageCaseFinancialsPanelProps {
  caseId: string;
  /** Phiếu đang mở; có thì mới tạo được phiếu thu chi (điền sẵn mã, biển số, khách). */
  record?: GarageCaseDetail;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
}

/**
 * Tải số liệu tài chính khi tab được mở, kèm phiếu thu chi garage V2 của phiếu.
 * Thanh toán của phiếu đi qua phiếu thu chi, không ghi cấn trừ trực tiếp.
 */
export function GarageCaseFinancialsPanel({
  caseId,
  record,
  onOpenDocument,
}: GarageCaseFinancialsPanelProps) {
  const summary = useCaseFinancialSummaryQuery(caseId);
  const settlements = useCaseSettlementsQuery(caseId);
  const invoices = useCaseLinkedInvoicesQuery(caseId);
  const queries = [summary, settlements, invoices];

  const voucherContext = record && {
    caseCode: record.caseCode,
    licensePlate: record.licensePlate,
    customerName: record.customerName,
    outstanding: summary.data?.receivable.outstanding ?? null,
  };

  return (
    <>
      <GarageCaseFinancialsView
        summary={summary.data}
        settlements={settlements.data?.items}
        invoices={invoices.data?.items}
        loading={queries.some((query) => query.isPending)}
        failed={queries.some((query) => query.error && !query.data)}
        onOpenDocument={onOpenDocument}
      />
      <GarageCaseVouchersPanel caseId={caseId} context={voucherContext} />
    </>
  );
}
