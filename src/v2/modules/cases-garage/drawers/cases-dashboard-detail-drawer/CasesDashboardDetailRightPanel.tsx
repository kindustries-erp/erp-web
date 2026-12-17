import { V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { V2OverviewCard } from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";

export function CasesDashboardDetailRightPanel({
  totalVehicles,
  totalCases,
  totalAmount,
}: {
  totalVehicles: number;
  totalCases: number;
  totalAmount: number;
}) {
  const { t } = useV2Translation();
  return (
    <V2Stack gap="md">
      <V2OverviewCard padding="md" className="flex flex-col gap-3">
        <V2Text variant="label" weight="bold">
          {t("v2.casesDashboardGarage.drawerSummary", "Tóm tắt kỳ chọn")}
        </V2Text>
        <div className="flex items-center justify-between text-xs">
          <V2Text variant="caption" color="muted">
            {t("v2.casesDashboardGarage.totalVehicles", "Tổng số xe")}
          </V2Text>
          <V2Text
            as="span"
            variant="caption"
            weight="bold"
            className="tabular-nums"
          >
            {formatNumber(totalVehicles)}
          </V2Text>
        </div>
        <div className="flex items-center justify-between text-xs">
          <V2Text variant="caption" color="muted">
            {t("v2.casesDashboardGarage.totalCasesPage", "Số lệnh (trang)")}
          </V2Text>
          <V2Text
            as="span"
            variant="caption"
            weight="bold"
            className="tabular-nums"
          >
            {formatNumber(totalCases)}
          </V2Text>
        </div>
        <div className="flex items-center justify-between border-t border-border/60 pt-2 text-xs">
          <V2Text variant="caption" color="muted">
            {t("v2.casesDashboardGarage.totalAmountPage", "Tổng tiền (trang)")}
          </V2Text>
          <V2Text
            as="span"
            variant="caption"
            weight="bold"
            className="tabular-nums text-emerald-600 dark:text-emerald-400"
          >
            {formatAmount(totalAmount)}
          </V2Text>
        </div>
      </V2OverviewCard>
    </V2Stack>
  );
}
