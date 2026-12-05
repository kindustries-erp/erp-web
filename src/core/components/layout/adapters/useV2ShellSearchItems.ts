import { useMemo } from "react";
import type { V2SearchItem, V2TabEntry } from "@/v2/shared/components";
import { mergeOpenTabsFirst, useV2NavItems } from "@/v2/shared/components";
import { useV2OpenTabSearchItems } from "./useV2OpenTabSearchItems";

/**
 * Danh sách mục cho Ctrl+K của shell: tab đang mở lên trước, rồi đến menu.
 * Mục menu trùng trang đang mở sẽ bị ẩn (xem mergeOpenTabsFirst).
 */
export function useV2ShellSearchItems(
  tabs: V2TabEntry[],
  activeTabId: string,
): V2SearchItem[] {
  const navSearchItems = useV2NavItems();
  const openTabSearchItems = useV2OpenTabSearchItems(tabs, activeTabId);

  return useMemo(
    () => mergeOpenTabsFirst(openTabSearchItems, navSearchItems),
    [openTabSearchItems, navSearchItems],
  );
}
