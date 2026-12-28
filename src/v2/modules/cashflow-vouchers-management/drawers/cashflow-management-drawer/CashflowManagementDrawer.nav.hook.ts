import * as React from "react";
import {
  cashflowMainTabOf,
  cashflowSubTabOf,
  toCashflowDrawerTab,
  type CashflowDrawerTab,
} from "./cashflowDrawerTabs.rule";

/** Tab chính và tab con; đổi dòng thì về `initialTab`, từ Lịch sử về Chi tiết thì giữ tab con cũ. */
export function useCashflowDrawerNav(
  recordId: string,
  canReadInvoices: boolean,
  initialTab: CashflowDrawerTab = "detail",
) {
  const [state, setState] = React.useState<{
    id: string;
    tab: CashflowDrawerTab;
    detailTab: CashflowDrawerTab;
  }>({ id: "", tab: initialTab, detailTab: "detail" });
  const current =
    state.id === recordId ? state : { tab: initialTab, detailTab: initialTab };

  const onTabChange = (key: string) => {
    const next = toCashflowDrawerTab(key);
    const tab = next === "detail" ? current.detailTab : next;
    setState({
      id: recordId,
      tab: tab === "history" && next === "detail" ? "detail" : tab,
      detailTab: next === "history" ? current.detailTab : tab,
    });
  };

  return {
    tab: current.tab,
    main: cashflowMainTabOf(current.tab, canReadInvoices),
    sub: cashflowSubTabOf(current.tab, canReadInvoices),
    onTabChange,
  };
}

export type CashflowDrawerNav = ReturnType<typeof useCashflowDrawerNav>;
