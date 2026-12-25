import {
  GarageCaseFinancialsView,
  GarageQuoteCostStructure,
  GarageQuoteSummary,
  type GarageCaseDetail,
  type GarageCaseDocumentRef,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  useCaseFinancialSummaryQuery,
  useCaseLinkedInvoicesQuery,
  useCaseSettlementsQuery,
} from "../../api/queries/useCaseDetailQueries";
import { GarageCaseStockIssuePanel } from "../garage-case-stock-issue-panel";
import { GarageCaseVouchersPanel } from "../garage-case-vouchers-panel";

export interface GarageCaseFinancialsPanelProps {
  caseId: string;
  /** Phiếu đang mở; có thì mới tạo được phiếu thu chi (điền sẵn mã, biển số, khách). */
  record?: GarageCaseDetail;
  /** Lãi gộp của phiếu, dùng cho Tổng kết & cơ cấu chi phí. */
  performance: GarageCasePerformanceProps;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
}

/**
 * Tải số liệu tài chính khi tab được mở, kèm phiếu thu chi garage V2 của phiếu.
 * Thanh toán của phiếu đi qua phiếu thu chi, không ghi cấn trừ trực tiếp. Phiếu xuất kho và Tổng kết chi phí cũng
 * nằm ở đây, không hiện ở tab Chi tiết vì khách đứng gần có thể nhìn thấy.
 */
export function GarageCaseFinancialsPanel({
  caseId,
  record,
  performance,
  onOpenDocument,
}: GarageCaseFinancialsPanelProps) {
  const { t } = useV2Translation();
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
      {record?.stockIssue && (
        <GarageCaseStockIssuePanel issue={record.stockIssue} />
      )}
      {record && (
        <DrawerSection
          collapsible
          title={t(
            "v2.garageCaseEntry.summaryTitle",
            "Tổng kết & cơ cấu chi phí",
          )}
        >
          <V2Stack gap="sm">
            <GarageQuoteSummary record={record} wide />
            <GarageQuoteCostStructure {...performance} />
          </V2Stack>
        </DrawerSection>
      )}
    </>
  );
}
