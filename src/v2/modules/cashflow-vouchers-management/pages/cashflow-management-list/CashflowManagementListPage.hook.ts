import * as React from "react";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2InvalidateQueries } from "@/v2/shared/hooks/useV2InvalidateQueries";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2TabDrill } from "@/v2/shared/hooks/useV2TabDrill";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { cashflowManagementKeys } from "../../api/queries/cashflowManagementKeys";
import { useCashflowTabStatsQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  CASHFLOW_MANAGEMENT_TABS,
  defaultCashflowTab,
  type CashflowManagementTab,
} from "./cashflowManagementList.config";
import {
  buildCashflowOverviewTab,
  buildCashflowPartnersTab,
} from "./CashflowManagementListPage.dashboards";
import { buildCashflowManagementTabs } from "./CashflowManagementListPage.tabs";
import { buildCashflowOverviewHandlers } from "./cashflowOverviewDrill";
import {
  CASHFLOW_CREATE_RESOURCE,
  type CashflowManagementPanel,
  useCashflowManagementTableConfig,
} from "./useCashflowManagementTableConfig";
import { useCashflowManagementViews } from "./useCashflowManagementViews";
import { useCashflowManagementDrawerState } from "./useCashflowManagementDrawerState";

export type { CashflowManagementPanel } from "./useCashflowManagementTableConfig";
const CREATE_RESOURCE = CASHFLOW_CREATE_RESOURCE;

/** Trạng thái trang: tab theo quyền, cột, tài khoản đang lọc (trên URL), dòng đang mở. */
export function useCashflowManagementListPage() {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();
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
  const tableQueries = React.useRef<Record<string, V2TableQuery>>({});
  const onQueryChange = React.useCallback(
    (tab: CashflowManagementTab, query: V2TableQuery) => {
      tableQueries.current[tab.key] = query;
    },
    [],
  );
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
  // Đổi tài khoản khi đang ở trang 2 trở đi: dựng lại bảng (resetKey) để về trang 1, bộ lọc cột vẫn đọc từ URL.
  const [resets, setResets] = React.useState({ bank: 0, cash: 0 });
  const selectAccount = (tab: CashflowManagementTab, id: string | null) => {
    const pageParam = `${tab.key}.page`;
    if (search.get(pageParam)) {
      setResets((current) => ({ ...current, [tab.key]: current[tab.key] + 1 }));
    }
    updateV2SearchParams((params) => {
      params.delete(pageParam);
      if (id) params.set(tab.accountParam, id);
      else params.delete(tab.accountParam);
    });
  };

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
    accountOf: (tab) => search.get(tab.accountParam),
    resetKeyOf: (tab) => `${resets[tab.key]}:${tabDrill.resetKeyOf(tab.key)}`,
    selectAccount,
    openDetail,
    onListError,
    onQueryChange,
    stats: tabStats.data,
  });
  const tabs = listTabs.length
    ? [
        buildCashflowOverviewTab(t, {
          sources: allowedTabs.map((tab) => tab.sourceType),
          buildHandlers: (period) =>
            buildCashflowOverviewHandlers(
              allowedTabs,
              tabDrill.drill,
              openDetail,
              period,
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
      collection: CREATE_RESOURCE[activeConfig.sourceType],
      action: V2ErpAction.CREATE,
    }),
    canReconcile: can({
      collection: V2ErpResource.INVOICES,
      action: V2ErpAction.READ,
    }),
    canUpdate: can({
      collection: CREATE_RESOURCE[activeConfig.sourceType],
      action: V2ErpAction.UPDATE,
    }),
    panel,
    open: setPanel,
    close: () => setPanel(null),
    getTableQuery: () => tableQueries.current[activeConfig.key] ?? null,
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
