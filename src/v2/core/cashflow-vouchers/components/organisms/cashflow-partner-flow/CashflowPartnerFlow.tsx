import * as React from "react";
import {
  V2Button,
  V2PeriodBar,
  V2Stack,
  V2StandardTable,
  V2Text,
} from "@/v2/shared/components";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import type { CashflowPartnerFlowRow } from "../../../domain/types/cashflowPartnerFlow.types";
import type { CashflowPartnerFlowProps } from "./CashflowPartnerFlow.type";
import { buildPartnerFlowColumns } from "./cashflowPartnerFlow.columns";
import { CashflowPartnerFlowFilters } from "./CashflowPartnerFlowFilters";
import { CashflowPartnerFlowKpis } from "./CashflowPartnerFlowKpis";

export const CASHFLOW_PARTNER_FLOW_TABLE_ID = "v2-cashflow-partner-flow";

/** Tab Theo đối tượng: mỗi dòng một đối tượng với tiền vào, tiền ra, chênh lệch trong kỳ. */
export const CashflowPartnerFlow: React.FC<CashflowPartnerFlowProps> = ({
  data,
  isLoading,
  isError,
  onRetry,
  period,
  range,
  onPeriodChange,
  query,
  onQueryChange,
  onOpenPartner,
}) => {
  const { t } = useV2Translation();
  const o = (key: string) => t(`v2.cashflowVouchers.overview.${key}`);
  const trendColor = v2FlowColors(useV2ChartTheme().mode).in;
  const columns = React.useMemo(
    () => buildPartnerFlowColumns(t, trendColor, onOpenPartner),
    [t, trendColor, onOpenPartner],
  );
  const { page, pageSize } = query;

  return (
    <V2Stack className="min-h-0 flex-1 gap-3 overflow-y-auto pb-4 sm:gap-4">
      <V2PeriodBar value={period} onValueChange={onPeriodChange} />
      {isError ? (
        <div className="flex flex-col items-center gap-2 py-10">
          <V2Text as="p" variant="body-sm" color="muted" role="alert">
            {o("loadError")}
          </V2Text>
          <V2Button type="button" variant="outline" onClick={onRetry}>
            {o("retry")}
          </V2Button>
        </div>
      ) : (
        <>
          <CashflowPartnerFlowKpis data={data} range={range} />
          <CashflowPartnerFlowFilters
            query={query}
            onQueryChange={onQueryChange}
          />
          <V2StandardTable<CashflowPartnerFlowRow>
            // Bảng tự giữ số trang: đổi điều kiện thì dựng lại để về trang 1.
            key={[period, query.search, query.flow, query.sort].join("|")}
            tableId={CASHFLOW_PARTNER_FLOW_TABLE_ID}
            mode="server"
            columns={columns}
            items={data?.items ?? []}
            total={data?.pagination.total ?? 0}
            loading={isLoading}
            getRowKey={(row) => row.partnerKey}
            initialQuery={{ page, pageSize }}
            onQueryChange={(next) => {
              if (next.page !== page || next.pageSize !== pageSize) {
                onQueryChange({ page: next.page, pageSize: next.pageSize });
              }
            }}
            onRowClick={onOpenPartner}
            emptyLabel={t("v2.cashflowVouchers.partnerFlow.empty")}
            hideToolbar
            // Trang tự cuộn: danh sách thẻ trên điện thoại không được co theo khung.
            className="max-md:h-auto max-md:shrink-0"
            containerClassName="min-h-[360px]"
          />
        </>
      )}
    </V2Stack>
  );
};
CashflowPartnerFlow.displayName = "CashflowPartnerFlow";
