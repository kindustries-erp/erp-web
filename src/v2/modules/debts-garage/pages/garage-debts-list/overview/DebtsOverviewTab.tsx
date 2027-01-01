import * as React from "react";
import { CalendarRange, Hourglass, ListOrdered } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import {
  DebtAgingChart,
  DebtAttentionList,
  DebtHorizonGrid,
  DebtKpiGrid,
  DebtMonthTable,
  DebtTopList,
  type DebtAgingHorizon,
  type DebtDirection,
  type DebtExcessKind,
  type DebtGroupBy,
  type DebtTopGroup,
} from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useDebtsAnalyticsQuery } from "../../../api";
import "../../../debtsGarage.locale";

export interface DebtsOverviewTabProps {
  groupBy: DebtGroupBy;
  onOpenHorizon: (horizon: DebtAgingHorizon) => void;
  onOpenExcess: (kind: DebtExcessKind) => void;
  /** Bấm một tháng (`yyyy-MM`) để xem phiếu phải thu phát sinh trong tháng */
  onOpenMonth: (month: string) => void;
  onOpenGroup: (direction: DebtDirection, item: DebtTopGroup) => void;
}

/** Khối công nợ: ba thẻ tổng, tuổi nợ và việc cần xử lý, công nợ theo tháng, nợ nhiều nhất theo cách gộp đang chọn. */
export const DebtsOverviewTab: React.FC<DebtsOverviewTabProps> = ({
  groupBy,
  onOpenHorizon,
  onOpenExcess,
  onOpenMonth,
  onOpenGroup,
}) => {
  const { t } = useV2Translation();
  const { data, isLoading, isError } = useDebtsAnalyticsQuery(groupBy);

  if (isError) {
    return (
      <div data-testid="debts-overview-tab">
        <V2Text as="p" role="alert" color="destructive">
          {t("v2.debtsGarage.errors.load")}
        </V2Text>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4" data-testid="debts-overview-tab">
      <DebtKpiGrid summary={data?.summary} loading={isLoading} />
      <V2OverviewSectionHeader
        title={t("v2.debts.overview.agingSection")}
        icon={<Hourglass className="h-3.5 w-3.5" />}
      />
      <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
        <DebtAgingChart
          className="xl:col-span-7"
          timeHorizons={data?.timeHorizons}
          loading={isLoading}
        >
          <DebtHorizonGrid
            timeHorizons={data?.timeHorizons}
            loading={isLoading}
            onSelect={onOpenHorizon}
          />
        </DebtAgingChart>
        <DebtAttentionList
          className="xl:col-span-5"
          summary={data?.summary}
          overdueReceivable={
            data?.timeHorizons.criticalOverdue90Plus.receivable
          }
          loading={isLoading}
          onOpenHorizon={onOpenHorizon}
          onOpenExcess={onOpenExcess}
        />
      </div>
      {(isLoading || !!data?.months?.length) && (
        <>
          <V2OverviewSectionHeader
            title={t("v2.debts.overview.months")}
            description={t("v2.debts.overview.monthsHint")}
            icon={<CalendarRange className="h-3.5 w-3.5" />}
          />
          <DebtMonthTable
            months={data?.months}
            loading={isLoading}
            onSelect={onOpenMonth}
          />
        </>
      )}
      <V2OverviewSectionHeader
        title={t("v2.debts.overview.top")}
        icon={<ListOrdered className="h-3.5 w-3.5" />}
      />
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <DebtTopList
          title={t("v2.debts.direction.RECEIVABLE")}
          direction="RECEIVABLE"
          items={data?.topReceivableCustomers}
          loading={isLoading}
          onSelect={(item) => onOpenGroup("RECEIVABLE", item)}
        />
        <DebtTopList
          title={t("v2.debts.direction.PAYABLE")}
          direction="PAYABLE"
          items={data?.topPayableSuppliers}
          loading={isLoading}
          onSelect={(item) => onOpenGroup("PAYABLE", item)}
        />
      </div>
    </div>
  );
};
