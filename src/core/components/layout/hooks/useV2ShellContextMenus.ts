import { useCallback, type MouseEvent } from "react";
import type { PageKey } from "@/shared/types";
import { useAppStore } from "@/core/config/appStore";
import {
  type V2SidebarItem,
  type V2TabEntry,
  triggerV2ContextMenu,
  V2ContextMenuSource,
} from "@/v2/shared/components";

/** Menu chuột phải cho mục sidebar và tab trên shell. */
export function useV2ShellContextMenus(tabs: V2TabEntry[]) {
  const handleSidebarItemContextMenu = useCallback(
    (item: V2SidebarItem, e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      triggerV2ContextMenu(
        e.clientX,
        e.clientY,
        item.id as PageKey,
        item.label,
        undefined,
        V2ContextMenuSource.SIDEBAR,
      );
    },
    [],
  );

  const handleTabContextMenu = useCallback(
    (tabId: string, e: MouseEvent) => {
      const openTab = useAppStore
        .getState()
        .openTabs.find((item) => item.instanceId === tabId);
      const tabEntry = tabs.find((item) => item.id === tabId);
      if (!openTab) return;
      e.preventDefault();
      e.stopPropagation();
      triggerV2ContextMenu(
        e.clientX,
        e.clientY,
        openTab.pageKey,
        typeof tabEntry?.label === "string"
          ? tabEntry.label
          : String(openTab.pageKey),
        undefined,
        V2ContextMenuSource.TABBAR,
        openTab.instanceId,
      );
    },
    [tabs],
  );

  return { handleSidebarItemContextMenu, handleTabContextMenu };
}
