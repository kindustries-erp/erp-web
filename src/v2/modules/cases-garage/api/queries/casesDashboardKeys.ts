import {
  CASES_DASHBOARD_QUERY_ROOT,
  CASES_DASHBOARD_STATS_QUERY_KEY,
} from "@/v2/core/cases-garage";
import type {
  CasesDashboardOverviewParams,
  CasesDashboardVehiclesParams,
} from "../../domain/casesDashboard.type";

/** Khóa React Query của dashboard garage V2; mọi khóa bắt đầu bằng `cases-dashboard-garage`. */
export const casesDashboardKeys = {
  all: CASES_DASHBOARD_QUERY_ROOT,
  overview: (params: CasesDashboardOverviewParams = {}) =>
    [...casesDashboardKeys.all, "overview", params] as const,
  stats: () => CASES_DASHBOARD_STATS_QUERY_KEY,
  vehicles: (params: CasesDashboardVehiclesParams = {}) =>
    [...casesDashboardKeys.all, "vehicles", params] as const,
};
