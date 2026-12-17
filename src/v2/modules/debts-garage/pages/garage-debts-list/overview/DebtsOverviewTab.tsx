import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  DebtHorizonGrid,
  DebtKpiGrid,
  DebtTopList,
  type DebtAgingHorizon,
  type DebtDirection,
  type DebtGroupBy,
  type DebtTopGroup,
} from "@/v2/core/debts";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useDebtsAnalyticsQuery } from "../../../api";
import "../../../debtsGarage.locale";

export interface DebtsOverviewTabProps {
  groupBy: DebtGroupBy;
  onOpenHorizon: (horizon: DebtAgingHorizon) => void;
  onOpenGroup: (direction: DebtDirection, item: DebtTopGroup) => void;
}

/** Tab Tổng quan: ba thẻ tổng, năm mốc tuổi nợ, top phải thu và phải trả theo cách gộp đang chọn. */
export const DebtsOverviewTab: React.FC<DebtsOverviewTabProps> = ({
  groupBy,
  onOpenHorizon,
  onOpenGroup,
}) => {
  const { t } = useV2Translation();
  const { data, isLoading, isError } = useDebtsAnalyticsQuery(groupBy);

  return (
    <div className="flex flex-col gap-4 p-1" data-testid="debts-overview-tab">
      {isError && (
        <V2Text as="p" role="alert" color="destructive">
          {t("v2.debtsGarage.errors.load")}
        </V2Text>
      )}
      <DebtKpiGrid summary={data?.summary} loading={isLoading} />
      <section className="flex flex-col gap-2">
        <V2Text as="h2" weight="semibold">
          {t("v2.debts.overview.horizons")}
        </V2Text>
        <DebtHorizonGrid
          timeHorizons={data?.timeHorizons}
          loading={isLoading}
          onSelect={onOpenHorizon}
        />
      </section>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <DebtTopList
          title={t("v2.debts.overview.topReceivable")}
          items={data?.topReceivableCustomers}
          loading={isLoading}
          onSelect={(item) => onOpenGroup("RECEIVABLE", item)}
        />
        <DebtTopList
          title={t("v2.debts.overview.topPayable")}
          items={data?.topPayableSuppliers}
          loading={isLoading}
          onSelect={(item) => onOpenGroup("PAYABLE", item)}
        />
      </div>
    </div>
  );
};
