import * as React from "react";
import type { CaseListParams } from "../domain/caseQuery.type";
import { useGarageCaseExportDrawer } from "./GarageCaseExportDrawer.hook";
import { useGaragePeriodReportDrawer } from "./GaragePeriodReportDrawer.hook";
import { useGarageProfitReportExport } from "./useGarageProfitReportExport";

export type GarageExportKind = "period" | "cases" | "profit";

export interface UseGarageExportDrawerInput {
  defaultKind?: GarageExportKind;
  tableParams?: CaseListParams;
}

/**
 * Điều phối drawer Xuất Excel hợp nhất cho Garage V2 (giống V1):
 * chuyển đổi qua lại giữa "Báo cáo theo kỳ", "Bảng kê phiếu dịch vụ" và "Báo cáo lợi nhuận".
 */
export function useGarageExportDrawer({
  defaultKind = "period",
  tableParams,
}: UseGarageExportDrawerInput) {
  const [kind, setKind] = React.useState<GarageExportKind>(defaultKind);
  const casesVm = useGarageCaseExportDrawer(tableParams ?? {});
  const periodVm = useGaragePeriodReportDrawer();
  const profitVm = useGarageProfitReportExport();

  const isPeriod = kind === "period";
  const isProfit = kind === "profit";
  const activeHistory = { period: periodVm, cases: casesVm, profit: profitVm }[
    kind
  ].history;

  return {
    kind,
    setKind,
    isPeriod,
    isProfit,
    allowCurrentFilter: Boolean(tableParams),
    casesVm,
    periodVm,
    profitVm,
    activeHistory,
  };
}
