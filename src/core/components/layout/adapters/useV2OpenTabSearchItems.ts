import { createElement, isValidElement, useMemo } from "react";
import type { ElementType, ReactNode } from "react";
import { useAppStore } from "@/core/config/appStore";
import type { V2OpenTabItem, V2TabEntry } from "@/v2/shared/components";

/** Icon của tab có thể là component Lucide hoặc ReactNode; đổi về ReactNode cho ô tìm kiếm */
function toSearchIcon(icon: V2TabEntry["icon"]): ReactNode {
  if (!icon) return undefined;
  if (isValidElement(icon)) return icon;
  return createElement(icon as ElementType, { className: "w-4 h-4" });
}

/**
 * Biến các tab đang mở thành mục tìm kiếm cho Ctrl+K.
 * Nhãn và icon lấy từ `tabs` của useV2AdaptedTabs; mốc dùng và ghim lấy từ store.
 * Không sắp xếp ở đây, việc đó do mergeOpenTabsFirst đảm nhiệm.
 */
export function useV2OpenTabSearchItems(
  tabs: V2TabEntry[],
  activeTabId: string,
): V2OpenTabItem[] {
  const openTabs = useAppStore((state) => state.openTabs);

  return useMemo(() => {
    const entryById = new Map(tabs.map((entry) => [entry.id, entry]));

    return openTabs.map((tab) => {
      const entry = entryById.get(tab.instanceId);
      const title =
        entry && typeof entry.label === "string" ? entry.label : tab.pageKey;

      return {
        id: tab.instanceId,
        title,
        instanceId: tab.instanceId,
        pageKey: tab.pageKey,
        isActive: tab.instanceId === activeTabId,
        isPinned: Boolean(tab.pinned),
        lastActiveAt: tab.lastActiveAt,
        icon: toSearchIcon(entry?.icon),
      };
    });
  }, [openTabs, tabs, activeTabId]);
}
