import * as React from "react";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import { buildCashflowManagementColumns } from "../../components/organisms/cashflow-management-table";
import {
  CASHFLOW_MANAGEMENT_TABS,
  type CashflowManagementTab,
} from "./cashflowManagementList.config";
import { buildCashflowManagementTabs } from "./CashflowManagementListPage.tabs";
import { useCashflowManagementDrawerState } from "./useCashflowManagementDrawerState";

/** Trạng thái trang: tab theo quyền, cột, tài khoản đang lọc (trên URL), dòng đang mở. */
export function useCashflowManagementListPage() {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
  const showToast = useV2ToastStore((s) => s.showToast);
  const search = useV2SearchParams();
  const drawer = useCashflowManagementDrawerState();
  const { openDetail } = drawer;
  const branchOptions = useCashflowBranchOptionsQuery().data;

  const columns = React.useMemo(
    () =>
      buildCashflowManagementColumns(t, {
        openDetail,
        branchOptions: branchOptions ?? [],
      }),
    [branchOptions, openDetail, t],
  );
  const onListError = React.useCallback(
    (error: unknown) =>
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.page.loadError"),
        ),
        variant: "destructive",
      }),
    [showToast, t],
  );
  const selectAccount = (tab: CashflowManagementTab, id: string | null) =>
    updateV2SearchParams((params) => {
      if (id) params.set(tab.accountParam, id);
      else params.delete(tab.accountParam);
    });

  const tabs = buildCashflowManagementTabs({
    t,
    tabs: CASHFLOW_MANAGEMENT_TABS.filter((tab) => can(tab.permission)),
    columns,
    accountOf: (tab) => search.get(tab.accountParam),
    selectAccount,
    openDetail,
    onListError,
  });

  return { t, tabs, drawer };
}
