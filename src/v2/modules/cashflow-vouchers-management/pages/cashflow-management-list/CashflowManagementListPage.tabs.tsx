import * as React from "react";
import { Landmark, Wallet } from "lucide-react";
import type { V2Column, V2ModuleTab } from "@/v2/shared/components";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { cashflowManagementApi } from "../../api/cashflowManagementApi";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementListQuery } from "../../api/queries/useCashflowManagementQueries";
import { CashflowManagementAccountFilter } from "./cashflow-management-account-filter";
import { buildCashflowTabChipStats } from "./CashflowManagementPage.chip";
import type { CashflowManagementTab } from "./cashflowManagementList.config";

export interface CashflowManagementTabsContext {
  t: (key: string) => string;
  tabs: readonly CashflowManagementTab[];
  columns: V2Column<CashflowManagementRow>[];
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
  columns,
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
        columns,
        getRowKey: (row: CashflowManagementRow) => row.id,
        mode: "server",
        fetchOptions: (params) =>
          cashflowManagementApi.options(params, tab.sourceType),
        onRowDoubleClick: (row: CashflowManagementRow) => openDetail(row.id),
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.cashflowManagement.page.empty"),
        toolbar: {
          search: { placeholder: t("v2.cashflowManagement.page.search") },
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
