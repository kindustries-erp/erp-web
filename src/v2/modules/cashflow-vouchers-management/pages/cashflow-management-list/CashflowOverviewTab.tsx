import * as React from "react";
import {
  CashflowOverview,
  type CashflowMoneySource,
  type CashflowOverviewHandlers,
} from "@/v2/core/cashflow-vouchers";
import { useV2PeriodBar } from "@/v2/shared/components";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import { useCashflowOverviewQuery } from "../../api/queries/useCashflowOverviewQueries";

export interface CashflowOverviewTabProps {
  sources: CashflowMoneySource[];
  /** Tạo các hành động mở bảng đã lọc cho kỳ đang xem */
  buildHandlers: (period: V2DateRange) => CashflowOverviewHandlers;
}

/** Tab Tổng quan dòng tiền: giữ kỳ trên URL và tải số liệu. */
export const CashflowOverviewTab: React.FC<CashflowOverviewTabProps> = ({
  sources,
  buildHandlers,
}) => {
  const { period, setPeriod, range } = useV2PeriodBar();
  const { data, isLoading, isError, refetch } = useCashflowOverviewQuery(range);

  return (
    <CashflowOverview
      data={data}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      period={period}
      range={range}
      onPeriodChange={setPeriod}
      sources={sources}
      {...buildHandlers({ from: range.from, to: range.to })}
    />
  );
};
