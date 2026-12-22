import * as React from "react";

export type CashflowDrawerTab = "detail" | "netoff" | "documents" | "history";

/** Tab chính của drawer; đổi dòng thì về tab mặc định hoặc `initialTab`. */
export function useCashflowDrawerNav(
  recordId: string,
  initialTab: CashflowDrawerTab = "detail",
) {
  const [state, setState] = React.useState<{
    id: string;
    tab: CashflowDrawerTab;
  }>({ id: "", tab: initialTab });
  const tab: CashflowDrawerTab = state.id === recordId ? state.tab : initialTab;

  return {
    tab,
    onTabChange: (key: string) =>
      setState({ id: recordId, tab: key as CashflowDrawerTab }),
  };
}
