import * as React from "react";
import {
  CASHFLOW_SOURCE_RESOURCE,
  useFinanceReconciliationAccess,
} from "@/v2/core/cashflow-vouchers";
import { V2ErpAction } from "@/v2/shared/types";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2TabDrill } from "@/v2/shared/hooks/useV2TabDrill";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { cashflowManagementKeys } from "../../api/queries/cashflowManagementKeys";
import { useCashflowTabStatsQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  CASHFLOW_MANAGEMENT_TABS,
  defaultCashflowTab,
} from "./cashflowManagementList.config";
import {
  buildCashflowOverviewTab,
  buildCashflowPartnersTab,
} from "./CashflowManagementListPage.dashboards";
import { buildCashflowManagementTabs } from "./CashflowManagementListPage.tabs";
import { buildCashflowOverviewHandlers } from "./cashflowOverviewDrill";
import {
  type CashflowManagementPanel,
  useCashflowManagementTableConfig,
} from "./useCashflowManagementTableConfig";
import { useCashflowTabQueries } from "./useCashflowTabQueries";
import { useCashflowManagementViews } from "./useCashflowManagementViews";
import { useCashflowManagementDrawerState } from "./useCashflowManagementDrawerState";

export type { CashflowManagementPanel } from "./useCashflowManagementTableConfig";

/** Trạng thái trang: tab theo quyền, cột, tài khoản đang lọc (trên URL), dòng đang mở. */
export function useCashflowManagementListPage() {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
  const canReconcile = useFinanceReconciliationAccess();
  const showToast = useV2ToastStore((s) => s.showToast);
  const search = useV2SearchParams();
  const tabDrill = useV2TabDrill();
  const [defaultTab] = React.useState(() => defaultCashflowTab(search));
  const drawer = useCashflowManagementDrawerState();
  const { openDetail } = drawer;
  const [panel, setPanel] = React.useState<CashflowManagementPanel | null>(
    null,
  );
  const [selectedKeysBySource, setSelectedKeysBySource] = React.useState<
    Record<CashflowSourceType, string[]>
  >({ BANK: [], CASH: [] });
  const [compareIds, setCompareIds] = React.useState<string[] | null>(null);
  const onSelectionChange = React.useCallback(
    (source: CashflowSourceType, keys: string[]) => {
      setSelectedKeysBySource((prev) => ({ ...prev, [source]: keys }));
    },
    [],
  );
  const queries = useCashflowTabQueries(tabDrill.resetKeyOf);
  const { views, viewModesOf } = useCashflowManagementViews();
  const { columnsBySource, rowActionsBySource } =
    useCashflowManagementTableConfig({
      openDetail,
      openPanel: setPanel,
      views,
    });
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
  const allowedTabs = CASHFLOW_MANAGEMENT_TABS.filter((tab) =>
    can(tab.permission),
  );
  const tabStats = useCashflowTabStatsQuery(allowedTabs.length > 0);
  const refreshStats = useV2InvalidateQueries(cashflowManagementKeys.stats());

  const listTabs = buildCashflowManagementTabs({
    t,
    tabs: allowedTabs,
    columnsBySource,
    rowActionsBySource,
    viewModesOf,
    selectedKeysBySource,
    onSelectionChange,
    onCompare: setCompareIds,
    accountOf: queries.accountOf,
    resetKeyOf: queries.resetKeyOf,
    initialQueryOf: queries.initialQueryOf,
    selectAccount: queries.selectAccount,
    openDetail,
    onListError,
    onQueryChange: queries.onQueryChange,
    stats: tabStats.data,
  });
  const tabs = listTabs.length
    ? [
        buildCashflowOverviewTab(t, {
          sources: allowedTabs.map((tab) => tab.sourceType),
          buildHandlers: (inPeriod) =>
            buildCashflowOverviewHandlers(
              allowedTabs,
              tabDrill.drill,
              openDetail,
              inPeriod,
            ),
        }),
        ...listTabs,
        buildCashflowPartnersTab(t, openDetail),
      ]
    : [];

  const activeTab =
    tabs.find((tab) => tab.key === search.get("tab")) ??
    tabs.find((tab) => tab.key === defaultTab) ??
    tabs[0];
  const activeConfig = CASHFLOW_MANAGEMENT_TABS.find(
    (tab) => tab.key === activeTab?.key,
  );
  const actions = activeConfig && {
    sourceType: activeConfig.sourceType,
    accountId: search.get(activeConfig.accountParam),
    canCreate: can({
      collection: CASHFLOW_SOURCE_RESOURCE[activeConfig.sourceType],
      action: V2ErpAction.CREATE,
    }),
    canReconcile: canReconcile(activeConfig.sourceType),
    canUpdate: can({
      collection: CASHFLOW_SOURCE_RESOURCE[activeConfig.sourceType],
      action: V2ErpAction.UPDATE,
    }),
    panel,
    open: setPanel,
    close: () => setPanel(null),
    getTableQuery: () => queries.getQuery(activeConfig.key),
  };

  return {
    t,
    tabs,
    defaultTab: tabs.some((tab) => tab.key === defaultTab)
      ? defaultTab
      : tabs[0]?.key,
    drawer,
    actions,
    refreshStats,
    compareIds,
    openCompare: setCompareIds,
    closeCompare: () => setCompareIds(null),
  };
}
