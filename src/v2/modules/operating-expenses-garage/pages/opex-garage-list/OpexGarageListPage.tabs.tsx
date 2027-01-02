import {
  OPEX_COST_GROUPS,
  OpexCostGroup,
  type OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";
import type { V2ModuleTab } from "@/v2/shared/components";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { operatingExpensesGarageApi, useOpexGarageListQuery } from "../../api";
import {
  OPEX_GARAGE_ALL_TAB,
  OPEX_GARAGE_TABLE_ID,
} from "./opexGarageList.config";
import { OpexAutoCostButton } from "./OpexAutoCostButton";
import type { OpexGarageListState } from "./OpexGarageListPage.hook";

/** Một tab bảng cho "Tất cả" và mỗi nhóm chi phí; tab nhóm gửi `costGroup` lên API. */
export function buildOpexGarageTabs(
  state: OpexGarageListState,
): V2ModuleTab<OperatingExpenseRecord>[] {
  const { t } = state;
  const keys = [OPEX_GARAGE_ALL_TAB, ...OPEX_COST_GROUPS] as const;
  return keys.map((key) => {
    const costGroup = key === OPEX_GARAGE_ALL_TAB ? undefined : key;
    return {
      key,
      label: costGroup
        ? t(`v2.operatingExpenses.costGroups.${costGroup}`)
        : t("v2.opexGarage.tabs.all"),
      kind: "list" as const,
      table: {
        tableId: OPEX_GARAGE_TABLE_ID,
        columns: state.columns,
        getRowKey: (row: OperatingExpenseRecord) => row.id,
        mode: "server" as const,
        fetchOptions: operatingExpensesGarageApi.options,
        rowActions: state.rowActions,
        preferencesStorage: v2ColumnPreferencesStorage,
        viewPresetStorage: v2ViewPresetStorage,
        emptyLabel: t("v2.operatingExpenses.empty"),
        // Nhân sự và khấu hao thuộc nhóm chi phí vận hành: chỉ hiện ở tab Tất cả và tab nhóm đó
        toolbarExtra:
          !costGroup || costGroup === OpexCostGroup.OPEX ? (
            <>
              <OpexAutoCostButton kind="payroll" />
              <OpexAutoCostButton kind="depreciation" />
            </>
          ) : undefined,
        toolbar: { search: {}, filterPanel: {} },
      },
      useData: (query) => {
        state.tableQueries.current[key] = query;
        return useOpexGarageListQuery(query, { costGroup }, state.onListError);
      },
    };
  });
}
