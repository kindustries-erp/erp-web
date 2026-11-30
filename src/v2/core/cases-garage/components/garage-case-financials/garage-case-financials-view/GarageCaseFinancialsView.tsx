import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseFinancialSummary,
  GarageCaseLinkedInvoiceDetail,
  GarageCaseSettlementDetail,
} from "../../../cases";
import { buildGarageCaseDocumentRows } from "../garageCaseDocument.helper";
import {
  GarageCaseSide,
  type GarageCaseDocumentRef,
} from "../garageCaseFinancials.type";
import { GarageSettlementSection } from "../garage-settlement-section";
import {
  buildPayableSummaryRows,
  buildReceivableSummaryRows,
} from "./GarageCaseFinancialsView.summary";

export interface GarageCaseFinancialsViewProps {
  summary?: GarageCaseFinancialSummary;
  settlements?: GarageCaseSettlementDetail[];
  invoices?: GarageCaseLinkedInvoiceDetail[];
  loading?: boolean;
  /** Một trong ba nguồn tải lỗi thì không hiện số thiếu. */
  failed?: boolean;
  onOpenDocument: (document: GarageCaseDocumentRef) => void;
}

/** Tab Tài chính của phiếu: phải thu, phải trả và chứng từ cấn trừ; số lấy nguyên từ API. */
export function GarageCaseFinancialsView({
  summary,
  settlements,
  invoices,
  loading,
  failed,
  onOpenDocument,
}: GarageCaseFinancialsViewProps) {
  const { t } = useV2Translation();

  if (failed) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCaseFinancials.loadFailed")}
      </V2Text>
    );
  }
  if (loading || !summary || !settlements || !invoices) {
    return <V2Skeleton className="h-48 w-full" />;
  }

  const rows = (side: GarageCaseSide) =>
    buildGarageCaseDocumentRows(side, settlements, invoices, t);

  return (
    <V2Stack gap="none" data-testid="garage-case-financials">
      <GarageSettlementSection
        data-testid="garage-case-receivables"
        title={t("v2.garageCaseFinancials.receivableTitle")}
        summaryRows={buildReceivableSummaryRows(summary.receivable, t)}
        rows={rows(GarageCaseSide.RECEIVABLE)}
        total={summary.receivable.total}
        notice={
          summary.receivable.checkPayer ? (
            <V2Text
              variant="caption"
              className="rounded-md bg-warn-bg px-2 py-1 text-warn-fg"
            >
              {t("v2.garageCaseFinancials.checkPayer")}
            </V2Text>
          ) : null
        }
        onOpenDocument={onOpenDocument}
      />
      <GarageSettlementSection
        data-testid="garage-case-payables"
        title={t("v2.garageCaseFinancials.payableTitle")}
        summaryRows={buildPayableSummaryRows(summary.payable, t)}
        rows={rows(GarageCaseSide.PAYABLE)}
        total={summary.payable.amount}
        notice={
          summary.payable.cost === null ? (
            <V2Text variant="caption" color="muted">
              {t("v2.garageCaseFinancials.costNotRecorded")}
            </V2Text>
          ) : null
        }
        onOpenDocument={onOpenDocument}
      />
    </V2Stack>
  );
}
