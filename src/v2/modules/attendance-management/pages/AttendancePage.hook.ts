import * as React from "react";
import {
  readMonth,
  useAttendanceOverviewQuery,
  useAttendanceText,
} from "@/v2/core/attendance";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const collection = V2ErpResource.ATTENDANCE;

export const PERIOD_PARAM = "period";
export const SHEET_PARAM = "sheet";
export const SHEET_TAB = "sheet";

/** Tháng và chi nhánh đang xem nằm trên URL, dùng chung cho hai tab. */
export function useAttendancePage() {
  const a = useAttendanceText();
  const [rawPeriod, setPeriod] = useV2UrlParam(PERIOD_PARAM);
  const [rawBranch, setBranch] = useV2UrlParam(SHEET_PARAM);
  const period = readMonth(rawPeriod);
  const overview = useAttendanceOverviewQuery(period);
  const branches = overview.data?.branches ?? [];
  // API chỉ trả chi nhánh người xem được phép, nên chi nhánh lạ trên URL thì bỏ qua
  const current =
    branches.find((row) => row.branch.id === rawBranch) ??
    branches.find((row) => row.employeeCount > 0) ??
    branches[0] ??
    null;
  const openSheet = React.useCallback(
    (branchId: string) =>
      updateV2SearchParams((params) => {
        params.set("tab", SHEET_TAB);
        params.set(SHEET_PARAM, branchId);
      }),
    [],
  );

  return {
    a,
    period,
    setPeriod,
    overview,
    branches,
    current,
    setBranch,
    openSheet,
    canUpdate: useV2HasPermission({ collection, action: V2ErpAction.UPDATE }),
    canApprove: useV2HasPermission({ collection, action: V2ErpAction.APPROVE }),
  };
}

export type AttendancePageState = ReturnType<typeof useAttendancePage>;
