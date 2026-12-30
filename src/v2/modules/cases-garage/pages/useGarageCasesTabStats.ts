import * as React from "react";
import { useCasesDashboardStatsQuery } from "../api/queries/useCasesDashboardStatsQuery";
import {
  buildGarageCasesTabStats,
  type GarageCasesTabStats,
} from "./GarageCasesPage.stats";

/** Số liệu chip tab (`GET stats`). */
export function useGarageCasesTabStats(): GarageCasesTabStats | undefined {
  const { data } = useCasesDashboardStatsQuery();
  return React.useMemo(() => buildGarageCasesTabStats(data), [data]);
}
