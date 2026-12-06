import * as React from "react";
import { useCasesDashboardOverviewQuery } from "../api/queries/useCasesDashboardOverviewQuery";
import {
  buildGarageCasesTabStats,
  type GarageCasesTabStats,
} from "./GarageCasesPage.stats";

/** Số liệu chip tab (KPI tháng hiện tại), dùng chung cache với tab Tổng quan. */
export function useGarageCasesTabStats(): GarageCasesTabStats | undefined {
  const { data } = useCasesDashboardOverviewQuery();
  return React.useMemo(
    () => buildGarageCasesTabStats(data?.period.month),
    [data],
  );
}
