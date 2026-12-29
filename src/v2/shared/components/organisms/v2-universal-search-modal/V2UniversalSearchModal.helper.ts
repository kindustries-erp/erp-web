import * as React from "react";
import {
  formatV2TopNavLabel,
  type V2NavItem,
  type V2NavSectionData,
} from "@/v2/shared/types";
import { V2Icon } from "../../atoms";
import type {
  V2OpenTabItem,
  V2SearchItem,
} from "./V2UniversalSearchModal.type";

/**
 * Làm phẳng danh sách section điều hướng (Sidebar/TopNav V2) thành danh sách mục tìm kiếm cho Universal Search.
 * Giữ lại nhãn phân hệ (`category`), nhóm cha (`group`) và loại bỏ mục trùng id.
 */
export function flattenNavSectionsToSearchItems(
  sections: V2NavSectionData[],
): V2SearchItem[] {
  const result: V2SearchItem[] = [];
  const seen = new Set<string>();

  const walk = (items: V2NavItem[], category?: string, group?: string) => {
    for (const item of items) {
      const label = formatV2TopNavLabel(item.label) || item.label;
      if (item.children && item.children.length > 0) {
        walk(item.children, category, label);
        continue;
      }
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      result.push({
        id: item.id,
        title: label,
        category,
        group,
        icon: React.createElement(V2Icon, { icon: item.icon, size: 18 }),
      });
    }
  };

  for (const section of sections) {
    const category = section.label
      ? formatV2TopNavLabel(section.label) || section.label
      : undefined;
    walk(section.items, category);
  }

  return result;
}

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

/** Câu "Tôi muốn…" xếp sau menu; chọn thì mở trang quy trình và bung đúng câu. */
export function appendIntentSearchItems(
  items: V2SearchItem[],
  intents: Array<{
    group: string;
    intentId: string;
    question: string;
    keywords: string[];
    category?: string;
  }>,
  icon?: React.ReactNode,
): V2SearchItem[] {
  const intentEntries: V2SearchItem[] = intents.map((intent) => ({
    id: `intent:${intent.group}:${intent.intentId}`,
    title: intent.question,
    category: intent.category,
    keywords: intent.keywords,
    icon,
    section: "intent",
    processGroup: intent.group,
    intentId: intent.intentId,
  }));
  return [...items, ...intentEntries];
}
