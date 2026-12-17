import { useMemo } from "react";
import type {
  V2SearchItem,
  V2SidebarSectionData,
  V2TabEntry,
} from "@/v2/shared/components";
import {
  flattenNavSectionsToSearchItems,
  mergeOpenTabsFirst,
} from "@/v2/shared/components";
import { useV2OpenTabSearchItems } from "./useV2OpenTabSearchItems";

/**
 * Danh sách mục cho Ctrl+K của shell: tab đang mở lên trước, rồi đến menu từ `useV2ShellNavSections` (SSOT).
 * Mục menu trùng trang đang mở sẽ bị ẩn (xem mergeOpenTabsFirst).
 */
export function useV2ShellSearchItems(
  tabs: V2TabEntry[],
  activeTabId: string,
  sections: V2SidebarSectionData[],
): V2SearchItem[] {
  const navSearchItems = useMemo(
    () => flattenNavSectionsToSearchItems(sections),
    [sections],
  );
  const openTabSearchItems = useV2OpenTabSearchItems(tabs, activeTabId);

  return useMemo(
    () => mergeOpenTabsFirst(openTabSearchItems, navSearchItems),
    [openTabSearchItems, navSearchItems],
  );
}
