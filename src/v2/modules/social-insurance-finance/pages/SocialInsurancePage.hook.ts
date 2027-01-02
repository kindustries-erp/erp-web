import * as React from "react";
import { readMonth } from "@/v2/core/attendance";
import {
  useInsuranceOverviewQuery,
  useInsuranceText,
} from "@/v2/core/social-insurance";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

export const PERIOD_PARAM = "period";
export const SHEET_PARAM = "sheet";
export const SHEET_TAB = "sheet";
export const CHANGES_TAB = "changes";

/** Tháng và chi nhánh đang xem nằm trên URL, dùng chung cho các tab. */
export function useSocialInsurancePage() {
  const s = useInsuranceText();
  const [rawPeriod, setPeriod] = useV2UrlParam(PERIOD_PARAM);
  const [rawBranch, setBranch] = useV2UrlParam(SHEET_PARAM);
  const period = readMonth(rawPeriod);
  const overview = useInsuranceOverviewQuery(period);
  const branches = overview.data?.branches ?? [];
  const current =
    branches.find((row) => row.branch.id === rawBranch) ??
    branches.find((row) => row.people > 0) ??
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
    s,
    period,
    setPeriod,
    overview,
    branches,
    current,
    setBranch,
    openSheet,
    canUpdate: useV2HasPermission({
      collection: V2ErpResource.SOCIAL_INSURANCE,
      action: V2ErpAction.UPDATE,
    }),
  };
}

export type SocialInsurancePageState = ReturnType<
  typeof useSocialInsurancePage
>;
