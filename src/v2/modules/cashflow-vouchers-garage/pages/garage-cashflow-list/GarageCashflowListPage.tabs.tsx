import { LayoutGrid, Receipt } from "lucide-react";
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
  GARAGE_CASHFLOW_TABLE_ID,
  GARAGE_CASHFLOW_TAB_FILTERS as FILTERS,
  GarageCashflowTab,
} from "./garageCashflowList.config";
import type { GarageCashflowChipStats } from "./GarageCashflowChipStats";
import type { GarageCashflowListState } from "./GarageCashflowListPage.hook";
import { GarageCashflowOverviewTab } from "./overview/GarageCashflowOverviewTab";

/**
 * Tổng quan (KPI theo kỳ) và Phiếu thu chi (mọi phiếu kể cả dự thu, dự chi; cột Quá hạn ẩn mặc định).
 * Số liệu chip (`stats`) do trang truyền vào; thiếu thì chip không có số.
 */
export function buildGarageCashflowTabs(
  state: GarageCashflowListState,
  stats: GarageCashflowChipStats = {},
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
    icon: Receipt,
    tone: "success",
    kind: "list",
    ...stats[key],
    table: {
      tableId,
      columns,
      getRowKey: (row: CashflowVoucherRecord) => row.id,
      mode: "server",
      fetchOptions: garageCashflowApi.options,
      rowActions: state.rowActions,
      onRowDoubleClick: (row: CashflowVoucherRecord) =>
        state.openDetail(row.id),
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
      icon: LayoutGrid,
      tone: "neutral",
      kind: "dashboard",
      ...stats[GarageCashflowTab.OVERVIEW],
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
  ];
}
