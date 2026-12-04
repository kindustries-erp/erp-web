import { useState, useEffect, useCallback, useMemo } from "react";
import { pageToUrl } from "@/shared/utils/pageUrl";
import type { PageKey } from "@/shared/types";
import { useAppStore, STATIC_TABS } from "@/core/config/appStore";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2ContextMenu,
  V2ContextMenuPlacement,
  type V2ContextMenuGroup,
} from "@/v2/shared/components/molecules/v2-context-menu";
import {
  ExternalLink,
  Pin,
  PinOff,
  X,
  ArrowRight,
  XCircle,
} from "@/v2/shared/components/atoms/v2-icon";
import {
  V2ContextMenuSource,
  type V2AppContextMenuState,
} from "./V2AppContextMenu.type";

let _setState: ((s: V2AppContextMenuState | null) => void) | null = null;

export function triggerV2ContextMenu(
  x: number,
  y: number,
  page: PageKey,
  label: string,
  tab?: string,
  source: V2ContextMenuSource = V2ContextMenuSource.SIDEBAR,
  instanceId?: string,
) {
  _setState?.({ x, y, page, tab, label, source, instanceId });
}

export function openV2PageContextMenu(
  page: PageKey,
  label: string,
  anchor: HTMLElement,
  tab?: string,
  source: V2ContextMenuSource = V2ContextMenuSource.SIDEBAR,
  instanceId?: string,
) {
  const rect = anchor.getBoundingClientRect();
  triggerV2ContextMenu(
    rect.left,
    rect.bottom + 8,
    page,
    label,
    tab,
    source,
    instanceId,
  );
}

export function closeV2ContextMenu() {
  _setState?.(null);
}

export function useV2PageContextMenu(
  page: PageKey,
  label: string,
  tab?: string,
  source: V2ContextMenuSource = V2ContextMenuSource.SIDEBAR,
  instanceId?: string,
) {
  return useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (source === V2ContextMenuSource.TABBAR) {
        const el = (e.target as HTMLElement).closest<HTMLElement>(
          "[data-tab-page]",
        );
        if (el) {
          const domPage = el.dataset.tabPage as PageKey;
          const domInstanceId = el.dataset.tabInstanceId || instanceId;
          const domLabel = el.dataset.tabLabel || label;
          triggerV2ContextMenu(
            e.clientX,
            e.clientY,
            domPage,
            domLabel,
            tab,
            source,
            domInstanceId,
          );
          return;
        }
      }
      triggerV2ContextMenu(
        e.clientX,
        e.clientY,
        page,
        label,
        tab,
        source,
        instanceId,
      );
    },
    [page, label, source, tab, instanceId],
  );
}

/**
 * App-level context menu controller chuẩn V2 (mount 1 lần ở App root).
 */
export function V2AppContextMenu() {
  const { t } = useV2Translation();
  const [menu, setMenu] = useState<V2AppContextMenuState | null>(null);
  const openTabs = useAppStore((s) => s.openTabs);

  useEffect(() => {
    _setState = setMenu;
    return () => {
      _setState = null;
    };
  }, []);

  const handleClose = useCallback(() => setMenu(null), []);

  const groups: V2ContextMenuGroup[] = useMemo(() => {
    if (!menu) return [];

    const targetPage = menu.page;
    const targetInstanceId = menu.instanceId || targetPage;
    const isStaticTab = Boolean(STATIC_TABS[targetPage]);
    const isLastRemainingTab = openTabs.length <= 1;
    const isTabbarMenu = menu.source === V2ContextMenuSource.TABBAR;

    const targetIndex = openTabs.findIndex(
      (item) => item.instanceId === targetInstanceId,
    );
    const isPinnedTab = Boolean(
      targetIndex >= 0 && openTabs[targetIndex]?.pinned,
    );
    const hasTabsToRightOfTarget =
      targetIndex >= 0 &&
      openTabs
        .slice(targetIndex + 1)
        .some((tab) => !STATIC_TABS[tab.pageKey] && !tab.pinned);

    const hasOtherClosableTabs = openTabs.some(
      (tab) =>
        !STATIC_TABS[tab.pageKey] &&
        !tab.pinned &&
        tab.instanceId !== targetInstanceId,
    );

    const list: V2ContextMenuGroup[] = [
      {
        id: "open",
        items: [
          {
            id: "open-new-tab",
            label: t("v2.contextMenu.openInNewTab", "Mở trong liên kết mới"),
            icon: ExternalLink,
            onClick: () => {
              window.open(pageToUrl(menu.page, menu.tab), "_blank");
            },
          },
        ],
      },
    ];

    if (isTabbarMenu) {
      list.push({
        id: "tab-actions",
        items: [
          {
            id: "pin-tab",
            label: isPinnedTab
              ? t("v2.contextMenu.unpinTab", "Bỏ ghim tab")
              : t("v2.contextMenu.pinTab", "Ghim tab"),
            icon: isPinnedTab ? PinOff : Pin,
            onClick: () => {
              useAppStore.getState().togglePinTab(targetInstanceId);
            },
          },
          {
            id: "close-this-tab",
            label: t("v2.contextMenu.closeThisTab", "Đóng tab này"),
            icon: X,
            disabled: isStaticTab || isPinnedTab || isLastRemainingTab,
            onClick: () => {
              if (!isStaticTab && !isPinnedTab && !isLastRemainingTab) {
                useAppStore.getState().closeTab(targetInstanceId);
              }
            },
          },
          {
            id: "close-tabs-right",
            label: t("v2.contextMenu.closeTabsToRight", "Đóng tab bên phải"),
            icon: ArrowRight,
            disabled: !hasTabsToRightOfTarget,
            onClick: () => {
              useAppStore.getState().closeTabsToRight(targetInstanceId);
            },
          },
          {
            id: "close-other-tabs",
            label: t("v2.contextMenu.closeOtherTabs", "Đóng các tab khác"),
            icon: XCircle,
            disabled: !hasOtherClosableTabs,
            onClick: () => {
              useAppStore.getState().closeOtherTabs(targetInstanceId);
            },
          },
        ],
      });
    }

    return list;
  }, [menu, openTabs, t]);

  if (!menu) return null;

  const isTabbarMenu = menu.source === V2ContextMenuSource.TABBAR;
  const isNearBottom = menu.y > window.innerHeight / 2;

  return (
    <V2ContextMenu
      data-testid="app-context-menu"
      className="context-menu"
      position={{ x: menu.x, y: menu.y }}
      placement={
        isTabbarMenu && isNearBottom
          ? V2ContextMenuPlacement.BOTTOM
          : V2ContextMenuPlacement.TOP
      }
      minWidth={220}
      groups={groups}
      onClose={handleClose}
    />
  );
}

V2AppContextMenu.displayName = "V2AppContextMenu";
