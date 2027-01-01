import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { readMonth } from "@/v2/core/attendance";
import { usePayrollOverviewQuery, usePayrollText } from "@/v2/core/payroll";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { restrictedV2BranchIds } from "@/v2/shared/utils/v2PageBranchScope";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

const collection = V2ErpResource.PAYROLL;

export const PERIOD_PARAM = "period";
export const SHEET_PARAM = "sheet";
export const SHEET_TAB = "sheet";
export const PROFILES_TAB = "profiles";
export const PAYMENTS_TAB = "payments";
/** Tab xem theo từng chi nhánh nên cần ô chọn chi nhánh. */
export const BRANCH_TABS: readonly (string | null)[] = [
  SHEET_TAB,
  PAYMENTS_TAB,
  PROFILES_TAB,
];

/** Tháng và chi nhánh đang xem nằm trên URL, dùng chung cho các tab. */
export function usePayrollPage() {
  const p = usePayrollText();
  const [rawPeriod, setPeriod] = useV2UrlParam(PERIOD_PARAM);
  const [rawBranch, setBranch] = useV2UrlParam(SHEET_PARAM);
  const period = readMonth(rawPeriod);
  const overview = usePayrollOverviewQuery(period);
  const branches = overview.data?.branches ?? [];
  // API chỉ trả chi nhánh người xem được phép, nên chi nhánh lạ trên URL thì bỏ qua
  const current =
    branches.find((row) => row.branch.id === rawBranch) ??
    branches.find((row) => row.employees + row.missing > 0) ??
    branches[0] ??
    null;
  const openTab = React.useCallback(
    (tab: string, branchId?: string) =>
      updateV2SearchParams((params) => {
        params.set("tab", tab);
        if (branchId) params.set(SHEET_PARAM, branchId);
      }),
    [],
  );
  // Mức pháp định dùng chung toàn công ty nên người giới hạn chi nhánh chỉ xem
  const companyWide = useAuthStore(
    (s) => !restrictedV2BranchIds(s.effectivePermissions, collection).length,
  );

  return {
    p,
    period,
    setPeriod,
    overview,
    branches,
    current,
    setBranch,
    openTab,
    companyWide,
    canUpdate: useV2HasPermission({ collection, action: V2ErpAction.UPDATE }),
    canApprove: useV2HasPermission({ collection, action: V2ErpAction.APPROVE }),
  };
}

export type PayrollPageState = ReturnType<typeof usePayrollPage>;
