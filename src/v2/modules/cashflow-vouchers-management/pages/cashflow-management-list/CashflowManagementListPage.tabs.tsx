import * as React from "react";
import { FileSpreadsheet, Landmark, Wallet } from "lucide-react";
import type { V2Column, V2ModuleTab } from "@/v2/shared/components";
import { buildV2CompareBulkActions } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2CompareBulkAction";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import type {
  V2RowActionGroup,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { cashflowManagementApi } from "../../api/cashflowManagementApi";
import { CashflowB03Tab } from "./CashflowB03Tab";
import type {
  CashflowManagementRow,
  CashflowSourceType,
} from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementListQuery } from "../../api/queries/useCashflowManagementQueries";
import { CashflowManagementAccountFilter } from "./cashflow-management-account-filter";
import { buildCashflowTabChipStats } from "./CashflowManagementPage.chip";
import type { CashflowManagementTab } from "./cashflowManagementList.config";

export interface CashflowManagementTabsContext {
  t: (key: string) => string;
  tabs: readonly CashflowManagementTab[];
  columnsBySource: Record<
    CashflowSourceType,
    V2Column<CashflowManagementRow>[]
  >;
  rowActionsBySource: Record<
    CashflowSourceType,
    (row: CashflowManagementRow) => V2RowActionGroup[]
  >;
  selectedKeysBySource: Record<CashflowSourceType, string[]>;
  onSelectionChange: (source: CashflowSourceType, keys: string[]) => void;
  onCompare: (ids: string[]) => void;
  accountOf: (tab: CashflowManagementTab) => string | null;
  /** Đổi giá trị thì bảng của tab được dựng lại. */
  resetKeyOf: (tab: CashflowManagementTab) => string;
  selectAccount: (tab: CashflowManagementTab, id: string | null) => void;
  openDetail: (id: string) => void;
  onListError: (error: unknown) => void;
  /** Báo truy vấn hiện tại của bảng để drawer xuất "Theo filter hiện tại" dùng lại. */
  onQueryChange?: (tab: CashflowManagementTab, query: V2TableQuery) => void;
  stats?: V2StatsResponse;
}

/** Một tab bảng cho mỗi nguồn tiền người dùng được xem. */
export function buildCashflowManagementTabs({
  t,
  tabs,
  columnsBySource,
  rowActionsBySource,
  selectedKeysBySource,
  onSelectionChange,
  onCompare,
  accountOf,
  resetKeyOf,
  selectAccount,
  openDetail,
  onListError,
  onQueryChange,
  stats,
}: CashflowManagementTabsContext): V2ModuleTab<CashflowManagementRow>[] {
  return tabs.map((tab) => {
    const accountId = accountOf(tab);
    const filter =
      tab.sourceType === "BANK"
        ? { sourceType: tab.sourceType, bankAccountId: accountId }
        : { sourceType: tab.sourceType, cashBookId: accountId };
    return {
      key: tab.key,
      label: t(`v2.cashflowManagement.tabs.${tab.sourceType}`),
      icon: tab.sourceType === "BANK" ? Landmark : Wallet,
      tone: tab.sourceType === "BANK" ? "neutral" : "success",
      ...buildCashflowTabChipStats(tab.sourceType, stats, t),
      kind: "list",
      resetKey: resetKeyOf(tab),
      table: {
        tableId: tab.tableId,
        columns: columnsBySource[tab.sourceType],
        getRowKey: (row: CashflowManagementRow) => row.id,
        mode: "server",
        fetchOptions: (params) =>
          cashflowManagementApi.options(params, tab.sourceType),
        rowActions: rowActionsBySource[tab.sourceType],
        enableRowSelection: true,
        selectedKeys: selectedKeysBySource[tab.sourceType],
        onSelectionChange: (keys: string[]) =>
          onSelectionChange(tab.sourceType, keys),
        selectionSummary: {
          primaryKey: "signedAmount",
          extraMetrics: (rows) => {
            const active = rows.filter((r) => r.status !== "CANCELLED");
            const cashIn = active.reduce(
              (sum, r) => sum + (Number(r.creditAmount) || 0),
              0,
            );
            const cashOut = active.reduce(
              (sum, r) => sum + (Number(r.debitAmount) || 0),
              0,
            );
            return [
              {
                key: "creditAmount",
                label: t("v2.cashflowManagement.tabs.stats.cashIn"),
                variant: "amount",
                value: cashIn,
              },
              {
                key: "debitAmount",
                label: t("v2.cashflowManagement.tabs.stats.cashOut"),
                variant: "amount",
                value: cashOut,
              },
            ];
          },
        },
        onRowClick: (row: CashflowManagementRow) => openDetail(row.id),
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.cashflowManagement.page.empty"),
        toolbar: {
          search: { placeholder: t("v2.cashflowManagement.page.search") },
          bulkActions: buildV2CompareBulkActions({
            groupLabel: t("v2.cashflowManagement.compare.groupLabel"),
            actionLabel: t("v2.cashflowManagement.compare.action"),
            needMinLabel: t("v2.cashflowManagement.compare.needMin"),
            exceedMaxLabel: t("v2.cashflowManagement.compare.exceedMax"),
            selectedCount: selectedKeysBySource[tab.sourceType].length,
            onCompare: () =>
              onCompare(selectedKeysBySource[tab.sourceType].slice(0, 3)),
          }),
          filterPanel: {
            extraContent: (
              <CashflowManagementAccountFilter
                sourceType={tab.sourceType}
                value={accountId}
                onChange={(id) => selectAccount(tab, id)}
              />
            ),
          },
        },
      },
      useData: (query) => {
        React.useEffect(
          () => onQueryChange?.(tab, query),
          // `onQueryChange` ổn định theo trang; chỉ báo lại khi truy vấn đổi.
          [query],
        );
        return useCashflowManagementListQuery(query, filter, onListError);
      },
    };
  });
}

/** Tab báo cáo B03 theo tháng, nằm sau các tab bảng (cùng quyền đọc dòng tiền). */
export function buildCashflowB03Tab(
  t: (key: string) => string,
): V2ModuleTab<CashflowManagementRow> {
  return {
    key: "b03",
    label: t("v2.cashflowVouchers.b03.tab"),
    icon: FileSpreadsheet,
    tone: "neutral",
    kind: "dashboard",
    content: <CashflowB03Tab />,
  };
}
