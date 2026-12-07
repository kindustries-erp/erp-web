import {
  DEBT_GROUP_BY,
  buildDebtScopeFilterGroup,
  debtGroupDisplayLabel,
  type DebtGroupBy,
  type DebtGroupRow,
} from "@/v2/core/debts";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { debtsGarageApi, useDebtGroupListQuery } from "../../api";
import {
  GARAGE_DEBTS_SHARED_PARAMS,
  GARAGE_DEBTS_TABLE_IDS,
  GARAGE_DEBTS_TAB_DIRECTION,
} from "./garageDebtsList.config";
import type { GarageDebtsListState } from "./GarageDebtsListPage.hook";
import { DebtsOverviewTab } from "./overview";

/** Tab Tổng quan (dashboard) và hai tab bảng Phải thu / Phải trả, gộp theo `groupBy`. */
export function buildGarageDebtsTabs(
  state: GarageDebtsListState,
): V2ModuleTab<DebtGroupRow>[] {
  const { t, groupBy, scope } = state;
  const filter = { groupBy, scope };
  const scopeGroup = buildDebtScopeFilterGroup(t, scope, state.setScope);
  const lists = (["receivable", "payable"] as const).map((key) => {
    const direction = GARAGE_DEBTS_TAB_DIRECTION[key];
    return {
      key,
      label: t(`v2.debtsGarage.tabs.${key}`),
      kind: "list" as const,
      sharedParams: GARAGE_DEBTS_SHARED_PARAMS,
      // Đổi cách gộp hoặc phạm vi thì dựng lại bảng từ trang 1.
      resetKey: `${groupBy}:${scope}`,
      table: {
        tableId: GARAGE_DEBTS_TABLE_IDS[direction],
        columns: state.columns[direction],
        rowActions: state.rowActions[direction],
        getRowKey: (row: DebtGroupRow) => row.groupKey,
        onRowDoubleClick: (row: DebtGroupRow) =>
          state.openGroup(direction, {
            ...row,
            label: debtGroupDisplayLabel(t, row),
          }),
        mode: "server" as const,
        fetchOptions: (params: Parameters<typeof debtsGarageApi.options>[1]) =>
          debtsGarageApi.options(direction, params, filter),
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.debts.empty"),
        toolbar: {
          search: {},
          filterPanel: {},
          filterGroup: scopeGroup,
          viewModes: {
            title: t("v2.debts.groupBy.label"),
            items: DEBT_GROUP_BY.map((itemKey) => ({
              key: itemKey,
              label: t(`v2.debts.groupBy.${itemKey}`),
            })),
            activeKey: groupBy,
            onSelect: (nextKey: string) =>
              state.setGroupBy(nextKey as DebtGroupBy),
          },
        },
        enableRowSelection: true,
        selectedKeys: state.selection.keysOf(direction),
        onSelectionChange: (keys: string[]) =>
          state.selection.setKeysOf(direction, keys),
        selectionSummary: { primaryKey: "balanceAmount" },
      },
      useData: (query: Parameters<typeof useDebtGroupListQuery>[1]) => {
        state.tableQueries.current[direction] = query;
        return useDebtGroupListQuery(
          direction,
          query,
          filter,
          state.onListError,
        );
      },
    };
  });
  return [
    {
      key: "debts-overview",
      label: t("v2.debtsGarage.tabs.debtsOverview"),
      kind: "dashboard",
      sharedParams: GARAGE_DEBTS_SHARED_PARAMS,
      content: (
        <DebtsOverviewTab
          groupBy={groupBy}
          onOpenHorizon={state.setHorizon}
          onOpenGroup={(direction, item) =>
            state.openGroup(direction, {
              groupKey: item.groupKey,
              groupBy: item.groupBy,
              label:
                item.partnerName ||
                item.licensePlates?.join(", ") ||
                item.partnerCode,
            })
          }
        />
      ),
    },
    ...lists,
  ];
}
