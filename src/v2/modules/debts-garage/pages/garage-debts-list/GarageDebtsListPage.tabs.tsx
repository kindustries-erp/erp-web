import {
  buildDebtScopeFilterGroup,
  debtGroupByOf,
  debtGroupByOptions,
  debtGroupDisplayLabel,
  debtMonthText,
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
  GARAGE_DEBTS_TAB_DIRECTION,
  garageDebtsTableId,
} from "./garageDebtsList.config";
import type { GarageDebtsListState } from "./GarageDebtsListPage.hook";

/** Gợi ý lọc cột Tháng: API trả `YYYY-MM`, hiện `MM/YYYY`. */
const withMonthLabels = async (
  result: ReturnType<typeof debtsGarageApi.options>,
) => {
  const page = await result;
  return {
    ...page,
    items: page.items.map((o) => ({
      ...o,
      label: debtMonthText(o.value),
    })),
  };
};

/** Hai tab bảng Phải thu / Phải trả, gộp theo `groupBy`. Tổng quan nợ nằm trong tab Tổng quan của trang. */
export function buildGarageDebtsTabs(
  state: GarageDebtsListState,
): V2ModuleTab<DebtGroupRow>[] {
  const { t, scope } = state;
  const scopeGroup = buildDebtScopeFilterGroup(t, scope, state.setScope);
  const lists = (["receivable", "payable"] as const).map((key) => {
    const direction = GARAGE_DEBTS_TAB_DIRECTION[key];
    // Theo tháng chỉ có ở phải thu; phải trả khi đó vẫn gộp theo xe.
    const groupBy = debtGroupByOf(direction, state.groupBy);
    const filter = { groupBy, scope };
    return {
      key,
      label: t(`v2.debtsGarage.tabs.${key}`),
      kind: "list" as const,
      sharedParams: GARAGE_DEBTS_SHARED_PARAMS,
      // Đổi cách gộp hoặc phạm vi thì dựng lại bảng từ trang 1.
      resetKey: `${groupBy}:${scope}`,
      table: {
        tableId: garageDebtsTableId(direction, groupBy),
        columns: state.columns[direction],
        rowActions: state.rowActions[direction],
        getRowKey: (row: DebtGroupRow) => row.groupKey,
        onRowClick: (row: DebtGroupRow) =>
          state.openGroup(direction, {
            ...row,
            label: debtGroupDisplayLabel(t, row),
          }),
        mode: "server" as const,
        fetchOptions: (
          params: Parameters<typeof debtsGarageApi.options>[1],
        ) => {
          const result = debtsGarageApi.options(direction, params, filter);
          return groupBy === "month" && params.columnKey === "groupLabel"
            ? withMonthLabels(result)
            : result;
        },
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.debts.empty"),
        toolbar: {
          search: { placeholder: t("v2.debtsGarage.search.placeholder") },
          filterPanel: {},
          filterGroup: scopeGroup,
          viewModes: {
            title: t("v2.debts.groupBy.label"),
            items: debtGroupByOptions(direction).map((itemKey) => ({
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
  return lists;
}
