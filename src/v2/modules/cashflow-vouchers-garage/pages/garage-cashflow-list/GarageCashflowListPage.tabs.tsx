import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import {
  garageCashflowApi,
  useGarageCashflowListQuery,
  type GarageCashflowListFilter,
} from "../../api";
import {
  GARAGE_CASHFLOW_FORECAST_TABLE_ID,
  GARAGE_CASHFLOW_TABLE_ID,
  GARAGE_CASHFLOW_TAB_FILTERS as FILTERS,
  GarageCashflowTab,
} from "./garageCashflowList.config";
import type { GarageCashflowListState } from "./GarageCashflowListPage.hook";
import { GarageCashflowOverviewTab } from "./overview/GarageCashflowOverviewTab";

/** Tổng quan (KPI theo kỳ), Phiếu thu chi (mọi phiếu), Dự thu chi (EXPECTED, có quá hạn). */
export function buildGarageCashflowTabs(
  state: GarageCashflowListState,
): V2ModuleTab<CashflowVoucherRecord>[] {
  const { t } = state;
  const listTab = (
    key: GarageCashflowTab,
    tableId: string,
    filter: GarageCashflowListFilter,
    columns: GarageCashflowListState["columns"],
  ): V2ModuleTab<CashflowVoucherRecord> => ({
    key,
    label: t(`v2.garageCashflow.tabs.${key}`),
    kind: "list",
    table: {
      tableId,
      columns,
      getRowKey: (row: CashflowVoucherRecord) => row.id,
      mode: "server",
      fetchOptions: garageCashflowApi.options,
      rowActions: state.rowActions,
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      emptyLabel: t("v2.cashflowVouchers.empty"),
      toolbar: { search: {}, filterPanel: {} },
    },
    useData: (query) => {
      state.tableQueries.current[key] = query;
      return useGarageCashflowListQuery(query, filter, state.onListError);
    },
  });

  return [
    {
      key: GarageCashflowTab.OVERVIEW,
      label: t("v2.garageCashflow.tabs.overview"),
      kind: "dashboard",
      content: (
        <GarageCashflowOverviewTab
          period={state.period}
          onPeriodChange={state.setPeriod}
        />
      ),
    },
    listTab(
      GarageCashflowTab.VOUCHERS,
      GARAGE_CASHFLOW_TABLE_ID,
      FILTERS[GarageCashflowTab.VOUCHERS],
      state.columns,
    ),
    listTab(
      GarageCashflowTab.FORECAST,
      GARAGE_CASHFLOW_FORECAST_TABLE_ID,
      FILTERS[GarageCashflowTab.FORECAST],
      state.forecastColumns,
    ),
  ];
}
