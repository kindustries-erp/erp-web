import type {
  V2OpenTabItem,
  V2SearchItem,
} from "./V2UniversalSearchModal.type";

/**
 * Xếp tab đang mở lên trước, rồi đến mục menu.
 * Tab: ghim trước, sau đó tab đang xem, rồi theo lastActiveAt giảm dần.
 * Mục menu trùng pageKey với một tab đang mở sẽ bị ẩn.
 */
export function mergeOpenTabsFirst(
  openTabs: V2OpenTabItem[],
  menuItems: V2SearchItem[],
): V2SearchItem[] {
  const sortedTabs = [...openTabs].sort(
    (a, b) =>
      Number(b.isPinned) - Number(a.isPinned) ||
      Number(b.isActive) - Number(a.isActive) ||
      (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0),
  );

  const openPageKeys = new Set(sortedTabs.map((tab) => tab.pageKey));

  const tabEntries: V2SearchItem[] = sortedTabs.map((tab) => ({
    ...tab,
    section: "open-tab",
  }));

  const menuEntries: V2SearchItem[] = menuItems
    .filter((item) => !openPageKeys.has(item.id))
    .map((item) => ({ ...item, section: "menu" }));

  return [...tabEntries, ...menuEntries];
}
