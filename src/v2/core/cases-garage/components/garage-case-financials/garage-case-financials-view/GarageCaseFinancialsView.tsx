import type * as React from "react";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseFinancialSummary } from "../../../cases";
import {
  buildPayableSummaryRows,
  buildReceivableSummaryRows,
  compactPayableRows,
  compactReceivableRows,
  type GarageCaseShownTotal,
} from "./GarageCaseFinancialsView.summary";

export interface GarageCaseFinancialsViewProps {
  summary?: GarageCaseFinancialSummary;
  loading?: boolean;
  failed?: boolean;
  /** Nút cạnh tiêu đề, ví dụ "Khoản khác". */
  actions?: React.ReactNode;
  /** Bảng đối soát theo khoản. Có thì tổng nằm ở đầu thẻ, ở đây chỉ còn cảnh báo; người không xem được công nợ chỉ thấy phần tổng đầy đủ. */
  children?: React.ReactNode;
  /** Tổng mà bảng đối soát đang hiện ở đầu thẻ; khớp thì không lặp lại ở đây. */
  shownTotals?: {
    receivable: GarageCaseShownTotal;
    payable: GarageCaseShownTotal;
  };
}

/** Tab Tài chính của phiếu: tổng phải thu, phải trả và các khoản; số lấy nguyên từ API. */
export function GarageCaseFinancialsView({
  summary,
  loading,
  failed,
  actions,
  children,
  shownTotals,
}: GarageCaseFinancialsViewProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseFinancials.${key}`);

  if (failed) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {tr("loadFailed")}
      </V2Text>
    );
  }
  if (loading || !summary) return <V2Skeleton className="h-48 w-full" />;

  const { receivable, payable } = summary;
  const receivableRows = children
    ? compactReceivableRows(receivable, shownTotals?.receivable, t)
    : buildReceivableSummaryRows(receivable, t);
  const payableRows = children
    ? compactPayableRows(payable, shownTotals?.payable, t)
    : buildPayableSummaryRows(payable, t);
  return (
    <DrawerSection title={tr("title")} titleExtra={actions}>
      <V2Stack gap="sm" data-testid="garage-case-financials">
        {(receivableRows.some((r) => !r.hidden) || receivable.checkPayer) && (
          <V2Stack gap="xs" data-testid="garage-case-receivables">
            <V2DrawerRowList rows={receivableRows} />
            {receivable.checkPayer && (
              <V2Text
                variant="caption"
                className="rounded-md bg-warn-bg px-2 py-1 text-warn-fg"
              >
                {tr("checkPayer")}
              </V2Text>
            )}
          </V2Stack>
        )}
        {(payableRows.some((r) => !r.hidden) || payable.cost === null) && (
          <V2Stack gap="xs" data-testid="garage-case-payables">
            <V2DrawerRowList rows={payableRows} />
            {payable.cost === null && (
              <V2Text variant="caption" color="muted">
                {tr("costNotRecorded")}
              </V2Text>
            )}
          </V2Stack>
        )}
        {children}
      </V2Stack>
    </DrawerSection>
  );
}
