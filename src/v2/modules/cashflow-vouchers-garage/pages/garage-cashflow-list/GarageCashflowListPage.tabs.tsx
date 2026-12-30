import { LayoutGrid, Receipt } from "lucide-react";
import {
  getCashflowRowClassName,
  type CashflowVoucherRecord,
} from "@/v2/core/cashflow-vouchers";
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
import type { GarageCashflowExtension } from "./GarageCashflowListPage.extension";
import type { GarageCashflowListState } from "./GarageCashflowListPage.hook";
import { GarageCashflowOverviewTab } from "./overview/GarageCashflowOverviewTab";

/**
 * Tổng quan (KPI thu chi theo kỳ, kèm khối `overview` của phần mở rộng) và Phiếu thu chi (mọi phiếu kể cả dự thu, dự chi; cột Quá hạn ẩn mặc định).
 * Số liệu chip (`stats`) do trang truyền vào; thiếu thì chip không có số.
 */
export function buildGarageCashflowTabs(
  state: GarageCashflowListState,
  stats: GarageCashflowChipStats = {},
  overview?: GarageCashflowExtension["overview"],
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
    resetKey: state.resetKeyOf(key),
    ...stats[key],
    table: {
      tableId,
      columns,
      getRowKey: (row: CashflowVoucherRecord) => row.id,
      getRowClassName: getCashflowRowClassName,
      mode: "server",
      fetchOptions: garageCashflowApi.options,
      rowActions: state.rowActions,
      onRowClick: (row: CashflowVoucherRecord) => state.openDetail(row.id),
      preferencesStorage: v2ColumnPreferencesStorage,
      viewPresetStorage: v2ViewPresetStorage,
      emptyLabel: t("v2.cashflowVouchers.empty"),
      enableRowSelection: true,
      selectionSummary: { primaryKey: "signedAmount" },
      toolbar: {
        search: { placeholder: t("v2.garageCashflow.search.placeholder") },
        filterPanel: {},
        viewModes: {
          items: [
            {
              key: "overview",
              label: t("v2.garageCashflow.views.overview", "Tổng quan"),
              columns: {
                visibility: { overdueBucket: false },
                order: columns.map((c) => c.key),
              },
            },
            {
              key: "all",
              label: t("v2.garageCashflow.views.all", "Tất cả cột"),
              columns: {
                visibility: { overdueBucket: true },
                order: columns.map((c) => c.key),
              },
            },
          ],
          activeKey: state.view,
          onSelect: state.selectView,
        },
      },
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
      tooltipRows: [
        ...(stats[GarageCashflowTab.OVERVIEW]?.tooltipRows ?? []),
        ...(overview?.tooltipRows ?? []),
      ],
      sharedParams: overview?.sharedParams,
      content: (
        <div className="flex flex-col gap-6">
          <GarageCashflowOverviewTab
            period={state.period}
            onPeriodChange={state.setPeriod}
            onOpenMonth={state.openMonth}
          />
          {overview?.section}
        </div>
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
