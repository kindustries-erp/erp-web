import * as React from "react";
import type { CaseListParams } from "../domain/caseQuery.type";
import { useGarageCaseExportDrawer } from "./GarageCaseExportDrawer.hook";
import { useGaragePeriodReportDrawer } from "./GaragePeriodReportDrawer.hook";

export type GarageExportKind = "period" | "cases";

export interface UseGarageExportDrawerInput {
  defaultKind?: GarageExportKind;
  tableParams?: CaseListParams;
}

/**
 * Điều phối drawer Xuất Excel hợp nhất cho Garage V2 (giống V1):
 * chuyển đổi qua lại giữa "Báo cáo theo kỳ" và "Bảng kê phiếu dịch vụ".
 */
export function useGarageExportDrawer({
  defaultKind = "period",
  tableParams,
}: UseGarageExportDrawerInput) {
  const [kind, setKind] = React.useState<GarageExportKind>(defaultKind);
  const casesVm = useGarageCaseExportDrawer(tableParams ?? {});
  const periodVm = useGaragePeriodReportDrawer();

  const isPeriod = kind === "period";
  const activeHistory = isPeriod ? periodVm.history : casesVm.history;

  return {
    kind,
    setKind,
    isPeriod,
    allowCurrentFilter: Boolean(tableParams),
    casesVm,
    periodVm,
    activeHistory,
  };
}
