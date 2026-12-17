import type { PageKey, TabInstance } from "@/shared/types";
import { RENAMED_PAGE_KEYS } from "./constants";

const renameId = (id: string): string => {
  const [key, suffix] = id.split("__");
  const next = RENAMED_PAGE_KEYS[key];
  if (!next) return id;
  return suffix ? `${next}__${suffix}` : next;
};

const renameUrl = (url: string | undefined): string | undefined => {
  if (!url) return url;
  for (const [oldKey, newKey] of Object.entries(RENAMED_PAGE_KEYS)) {
    if (url === `/${oldKey}` || url.startsWith(`/${oldKey}?`)) {
      return `/${newKey}${url.slice(oldKey.length + 1)}`;
    }
  }
  return url;
};

/** Chuyển tab, tab đang mở và trang hiện tại có PageKey cũ sang PageKey mới. */
export function applyRenamedPageKeys(
  tabs: TabInstance[],
  currentInstanceId: string,
  currentPage: PageKey,
): { tabs: TabInstance[]; currentInstanceId: string; currentPage: PageKey } {
  return {
    tabs: tabs.map((tab) =>
      RENAMED_PAGE_KEYS[tab.pageKey]
        ? {
            ...tab,
            pageKey: RENAMED_PAGE_KEYS[tab.pageKey],
            instanceId: renameId(tab.instanceId),
            url: renameUrl(tab.url),
          }
        : tab,
    ),
    currentInstanceId: renameId(currentInstanceId),
    currentPage: RENAMED_PAGE_KEYS[currentPage] ?? currentPage,
  };
}
