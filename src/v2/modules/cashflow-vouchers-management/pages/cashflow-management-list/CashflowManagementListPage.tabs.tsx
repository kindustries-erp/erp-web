import { Landmark, Wallet } from "lucide-react";
import type { V2Column, V2ModuleTab } from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { cashflowManagementApi } from "../../api/cashflowManagementApi";
import type { CashflowManagementRow } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementListQuery } from "../../api/queries/useCashflowManagementQueries";
import { CashflowManagementAccountFilter } from "./cashflow-management-account-filter";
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
      useData: (query) =>
        useCashflowManagementListQuery(query, filter, onListError),
    };
  });
}
