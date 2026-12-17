import { useCallback, useState } from "react";
import { useCasesDashboardOverviewQuery } from "../api/queries/useCasesDashboardOverviewQuery";
import { useCasesDashboardVehiclesQuery } from "../api/queries/useCasesDashboardVehiclesQuery";
import type {
  CasesDashboardClass,
  CasesDashboardFunnelStage,
  CasesDashboardStage,
} from "../domain/casesDashboard.type";

export const CASES_LIST_PAGE_SIZE = 20;

export interface DashboardDrilldownFilter {
  label: string;
  stage?: CasesDashboardStage;
  classification?: CasesDashboardClass;
  date_from?: string;
  date_to?: string;
  isFunnel?: boolean;
}

/** Dữ liệu và trạng thái của trang dashboard garage; danh sách xe chỉ tải khi chọn drill-down. */
export function useCasesDashboardGarage() {
  const overviewQuery = useCasesDashboardOverviewQuery();
  const [selectedMonth, setSelectedMonth] = useState<string>("ALL");
  const [drilldown, setDrilldown] = useState<DashboardDrilldownFilter | null>(
    null,
  );
  const [page, setPage] = useState(1);

  const vehiclesQuery = useCasesDashboardVehiclesQuery(
    {
      stage: drilldown?.stage,
      classification: drilldown?.classification,
      date_from: drilldown?.date_from,
      date_to: drilldown?.date_to,
      page,
      pageSize: CASES_LIST_PAGE_SIZE,
    },
    drilldown !== null,
  );

  const openDrilldown = useCallback((next: DashboardDrilldownFilter) => {
    setDrilldown(next);
    setPage(1);
  }, []);

  const openStage = useCallback(
    (stage: CasesDashboardFunnelStage) => {
      openDrilldown({ label: stage, stage });
    },
    [openDrilldown],
  );

  const updateDrilldownFilter = useCallback(
    (
      patch: Partial<
        Pick<DashboardDrilldownFilter, "stage" | "classification">
      >,
    ) => {
      setDrilldown((prev) => (prev ? { ...prev, ...patch } : prev));
      setPage(1);
    },
    [],
  );

  const closeStage = useCallback(() => setDrilldown(null), []);

  return {
    kpi: overviewQuery.data?.period,
    funnel: overviewQuery.data?.funnel,
    pnlMonths: overviewQuery.data?.pnlMonths ?? [],
    isLoading: overviewQuery.isLoading,
    hasError: overviewQuery.isError,
    selectedMonth,
    setSelectedMonth,
    selectedStage: drilldown?.stage ?? null,
    drilldown,
    openDrilldown,
    updateDrilldownFilter,
    openStage,
    closeStage,
    vehicles: vehiclesQuery.data,
    vehiclesLoading: vehiclesQuery.isFetching,
    page,
    setPage,
  };
}
