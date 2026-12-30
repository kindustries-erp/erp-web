import type * as React from "react";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseFinancialSummary } from "../../../cases";
import { formatQuoteMoney } from "../../garage-case-quote/garage-quote-summary/GarageQuoteSummary.sections";
import {
  buildPayableSummaryRows,
  buildReceivableSummaryRows,
  compactPayableRows,
  compactReceivableRows,
} from "./GarageCaseFinancialsView.summary";

export interface GarageCaseFinancialsViewProps {
  summary?: GarageCaseFinancialSummary;
  loading?: boolean;
  failed?: boolean;
  /** Nút cạnh tiêu đề, ví dụ "Khoản khác". */
  actions?: React.ReactNode;
  /** Bảng đối soát theo khoản. Có thì phần tổng rút gọn; người không xem được công nợ chỉ thấy phần tổng đầy đủ. */
  children?: React.ReactNode;
}

/** Tab Tài chính của phiếu: tổng phải thu, phải trả và các khoản; số lấy nguyên từ API. */
export function GarageCaseFinancialsView({
  summary,
  loading,
  failed,
  actions,
  children,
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
  return (
    <DrawerSection
      title={tr("title")}
      titleExtra={
        <V2Stack className="flex-row items-center gap-3">
          {/* Điện thoại không đủ chỗ; số này có ngay ở dòng tổng bên dưới. */}
          <V2Text variant="body-sm" className="hidden tabular-nums md:block">
            {`${tr("summary.outstanding")} `}
            <strong>{formatQuoteMoney(receivable.outstanding)}</strong>
          </V2Text>
          {actions}
        </V2Stack>
      }
    >
      <V2Stack gap="sm" data-testid="garage-case-financials">
        <V2Stack gap="xs" data-testid="garage-case-receivables">
          <V2DrawerRowList
            rows={
              children
                ? compactReceivableRows(receivable, t)
                : buildReceivableSummaryRows(receivable, t)
            }
          />
          {receivable.checkPayer && (
            <V2Text
              variant="caption"
              className="rounded-md bg-warn-bg px-2 py-1 text-warn-fg"
            >
              {tr("checkPayer")}
            </V2Text>
          )}
        </V2Stack>
        <V2Stack gap="xs" data-testid="garage-case-payables">
          <V2DrawerRowList
            rows={
              children
                ? compactPayableRows(payable, t)
                : buildPayableSummaryRows(payable, t)
            }
          />
          {payable.cost === null && (
            <V2Text variant="caption" color="muted">
              {tr("costNotRecorded")}
            </V2Text>
          )}
        </V2Stack>
        {children}
      </V2Stack>
    </DrawerSection>
  );
}
