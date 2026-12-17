import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseGrossProfit } from "../../../cases";
import { buildGarageCasePerformanceRows } from "./GarageCasePerformance.rows";

export interface GarageCasePerformanceProps {
  grossProfit?: GarageCaseGrossProfit;
  loading?: boolean;
  failed?: boolean;
}

/** Hiệu quả kinh doanh của phiếu; chỉ phiếu hoàn thành mới có doanh thu, chi phí, lãi. */
export function GarageCasePerformance({
  grossProfit,
  loading,
  failed,
}: GarageCasePerformanceProps) {
  const { t } = useV2Translation();
  const recorded =
    grossProfit &&
    [grossProfit.revenue, grossProfit.cost, grossProfit.profit].some(
      (value) => value !== null,
    );

  const body = () => {
    if (loading) return <V2Skeleton className="h-24 w-full" />;
    if (recorded) {
      return (
        <V2DrawerRowList
          rows={buildGarageCasePerformanceRows(t, grossProfit)}
        />
      );
    }
    return (
      <V2Text variant="caption" color="muted">
        {failed
          ? t(
              "v2.garageCaseSidePanel.performance.loadFailed",
              "Không tải được hiệu quả kinh doanh",
            )
          : t(
              "v2.garageCases.quote.cost.notRecorded",
              "Chi phí và lãi chỉ ghi nhận khi phiếu hoàn thành",
            )}
      </V2Text>
    );
  };

  return (
    <DrawerSection
      title={t(
        "v2.garageCaseSidePanel.performance.title",
        "Hiệu quả kinh doanh",
      )}
    >
      {body()}
    </DrawerSection>
  );
}
