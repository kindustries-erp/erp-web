import * as React from "react";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { useV2MonthDefaultFilter } from "@/v2/shared/hooks/useV2MonthDefaultFilter";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import type { CashflowManagementTab } from "./cashflowManagementList.config";

type TabKey = CashflowManagementTab["key"];

/** Query của hai bảng Sao kê và Sổ quỹ: mặc định Kỳ tháng này, tài khoản trên URL, lúc nào dựng lại bảng. */
export function useCashflowTabQueries(drillKeyOf: (tabKey: string) => string) {
  const search = useV2SearchParams();
  // Đổi tài khoản khi đang ở trang 2 trở đi: dựng lại bảng (resetKey) để về trang 1, bộ lọc cột vẫn đọc từ URL.
  const [resets, setResets] = React.useState({ bank: 0, cash: 0 });
  const groupKeyOf = (tabKey: TabKey) =>
    `${resets[tabKey]}:${drillKeyOf(tabKey)}`;
  const defaults = {
    bank: useV2MonthDefaultFilter({
      tabKey: "bank",
      groupKey: groupKeyOf("bank"),
    }),
    cash: useV2MonthDefaultFilter({
      tabKey: "cash",
      groupKey: groupKeyOf("cash"),
    }),
  };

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

  /** Truy vấn hiện tại của từng bảng, cho drawer xuất "Theo filter hiện tại". */
  const current = React.useRef<Partial<Record<TabKey, V2TableQuery>>>({});
  const onQueryChange = (tab: CashflowManagementTab, query: V2TableQuery) => {
    current.current[tab.key] = query;
    defaults[tab.key].rememberQuery(query);
  };

  return {
    accountOf: (tab: CashflowManagementTab) => search.get(tab.accountParam),
    selectAccount,
    onQueryChange,
    getQuery: (tabKey: TabKey) => current.current[tabKey] ?? null,
    resetKeyOf: (tab: CashflowManagementTab) => defaults[tab.key].resetKey,
    initialQueryOf: (tab: CashflowManagementTab) =>
      defaults[tab.key].initialQuery,
  };
}
