import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import type { CashflowDrawerTab } from "../../drawers/cashflow-management-drawer/CashflowManagementDrawer.nav.hook";

const OPEN = "open";

export interface CashflowDetailOpenOptions {
  tab?: CashflowDrawerTab;
  mode?: "view" | "edit";
}

/** Dòng đang xem nằm trên URL (`?open=<id>`): tải lại vẫn mở đúng, Back đóng lại. */
export function useCashflowManagementDrawerState() {
  const openId = useV2SearchParams().get(OPEN);
  const [intent, setIntent] = React.useState<{
    id: string;
    tab?: CashflowDrawerTab;
    mode?: "view" | "edit";
  } | null>(null);

  const openDetail = React.useCallback(
    (id: string, options?: CashflowDetailOpenOptions) => {
      setIntent(options ? { id, ...options } : null);
      updateV2SearchParams((search) => search.set(OPEN, id), "push");
    },
    [],
  );
  const closeDetail = React.useCallback(() => {
    setIntent(null);
    updateV2SearchParams((search) => search.delete(OPEN));
  }, []);

  const activeIntent = intent && intent.id === openId ? intent : null;
  return {
    openId,
    initialTab: activeIntent?.tab,
    initialMode: activeIntent?.mode,
    openDetail,
    closeDetail,
  };
}
