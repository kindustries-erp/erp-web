import * as React from "react";
import {
  GarageCaseFinancialsView,
  GarageQuoteCostStructure,
  GarageQuoteSummary,
  garageOtherVoucherScope,
  reconcileGarageCase,
  type GarageCaseDetail,
  type GarageCaseDocumentRef,
  type GarageCasePerformanceProps,
  type GarageInvoicePickerProps,
} from "@/v2/core/cases-garage";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useCaseFinancialSummaryQuery } from "../../api/queries/useCaseDetailQueries";
import { useCaseSettlementQuery } from "../../api/queries/useCaseSettlement";
import { GarageCaseSettlementPanel } from "../garage-case-settlement-panel";
import { GarageCaseStockIssuePanel } from "../garage-case-stock-issue-panel";
import {
  GarageCaseVoucherCreateButton,
  GarageCaseVouchersPanel,
} from "../garage-case-vouchers-panel";

export interface GarageCaseFinancialsPanelProps {
  caseId: string;
  /** Phiếu đang mở; có thì mới tạo được phiếu thu chi (điền sẵn mã, biển số, khách). */
  record?: GarageCaseDetail;
  /** Lãi gộp của phiếu, dùng cho Tổng kết & cơ cấu chi phí. */
  performance: GarageCasePerformanceProps;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
  InvoicePicker?: React.ComponentType<GarageInvoicePickerProps>;
}

/**
 * Tải số liệu tài chính khi tab được mở. Phiếu thu chi, sao kê, hóa đơn đối soát trong một bảng; người
 * không có quyền xem công nợ thì chỉ thấy phần tổng và danh sách phiếu thu chi. Phiếu xuất kho và Tổng kết chi phí cũng
 * nằm ở đây, không hiện ở tab Chi tiết vì khách đứng gần có thể nhìn thấy.
 */
export function GarageCaseFinancialsPanel({
  caseId,
  record,
  performance,
  onOpenDocument,
  InvoicePicker,
}: GarageCaseFinancialsPanelProps) {
  const { t } = useV2Translation();
  const summary = useCaseFinancialSummaryQuery(caseId);
  const canSeeDebts = useV2HasPermission({
    collection: V2ErpResource.GARAGE_DEBTS,
    action: V2ErpAction.READ,
  });
  const settlement = useCaseSettlementQuery(caseId, canSeeDebts);

  const shownTotals = React.useMemo(() => {
    if (!settlement.data) return undefined;
    const [receivable, payable] = reconcileGarageCase(settlement.data).sections;
    return { receivable, payable };
  }, [settlement.data]);

  // Không tải được bảng đối soát thì vẫn liệt kê phiếu thu chi.
  const showsReconciliation =
    canSeeDebts && !(settlement.error && !settlement.data);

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
        // Chờ cả bảng đối soát, để dòng tổng không hiện rồi mất.
        loading={summary.isPending || (canSeeDebts && settlement.isPending)}
        shownTotals={shownTotals}
        failed={Boolean(summary.error && !summary.data)}
        actions={
          settlement.data && (
            <GarageCaseVoucherCreateButton
              caseId={caseId}
              context={voucherContext}
              scope={garageOtherVoucherScope(settlement.data.lines)}
            />
          )
        }
      >
        {canSeeDebts && (
          <GarageCaseSettlementPanel
            caseId={caseId}
            query={settlement}
            onOpenDocument={onOpenDocument}
            InvoicePicker={InvoicePicker}
          />
        )}
      </GarageCaseFinancialsView>
      {!showsReconciliation && (
        <GarageCaseVouchersPanel caseId={caseId} context={voucherContext} />
      )}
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
