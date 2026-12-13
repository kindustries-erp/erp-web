import * as React from "react";

export type CashflowDrawerTab = "detail" | "netoff" | "history";

/** Tab chính của drawer; đổi dòng thì về tab đầu. */
export function useCashflowDrawerNav(recordId: string) {
  const [state, setState] = React.useState<{
    id: string;
    tab: CashflowDrawerTab;
  }>({ id: "", tab: "detail" });
  const tab: CashflowDrawerTab = state.id === recordId ? state.tab : "detail";

  return {
    tab,
    onTabChange: (key: string) =>
      setState({ id: recordId, tab: key as CashflowDrawerTab }),
  };
}
