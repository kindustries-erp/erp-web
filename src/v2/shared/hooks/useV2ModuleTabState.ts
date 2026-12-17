import { useCallback, useRef } from "react";
import { clearV2TablePrefix } from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useV2SearchParams } from "./useV2SearchParams";

export interface UseV2ModuleTabStateOptions {
  tabKeys: string[];
  /** Tab mở khi URL không có tab hợp lệ; mặc định là tab đầu tiên */
  defaultTab?: string;
  /** Tên tham số URL giữ tab đang mở */
  paramName?: string;
  /** Tham số URL ngoài tiền tố `<tabKey>.` mà từng tab dùng */
  sharedParams?: Record<string, readonly string[]>;
}

type StashedParams = Array<[string, string]>;
type StashByTab = Record<string, StashedParams>;

/** Tham số mở drawer: chỉ thuộc về lúc đang xem, không mang sang tab khác */
const OVERLAY_PARAMS = [
  "open",
  "openTab",
  "openMode",
  "fromReception",
  "group",
  "groupLabel",
  "horizon",
];

/** Khóa cất các tham số dùng chung giữa nhiều tab */
const SHARED_STASH = "$shared";

/** Cất tham số mà tab đích không dùng, trả lại tham số tab đích cần */
const swapSharedParams = (
  search: URLSearchParams,
  stash: StashByTab,
  from: readonly string[],
  to: readonly string[],
): void => {
  const saved = new Map(stash[SHARED_STASH] ?? []);
  from
    .filter((name) => !to.includes(name))
    .forEach((name) => {
      const value = search.get(name);
      if (value === null) saved.delete(name);
      else saved.set(name, value);
      search.delete(name);
    });
  to.filter((name) => !from.includes(name)).forEach((name) => {
    const value = saved.get(name);
    if (value !== undefined && !search.has(name)) search.set(name, value);
  });
  stash[SHARED_STASH] = [...saved];
};

/** Phần cất nằm ở sessionStorage theo đường dẫn để sống qua việc rời trang rồi quay lại (trang bị unmount). */
const stashKey = (paramName: string) =>
  `v2.tabStash:${window.location.pathname}:${paramName}`;

const readStash = (paramName: string): StashByTab => {
  try {
    const raw = window.sessionStorage.getItem(stashKey(paramName));
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed !== null && typeof parsed === "object"
      ? (parsed as StashByTab)
      : {};
  } catch {
    return {};
  }
};

const writeStash = (paramName: string, stash: StashByTab): void => {
  try {
    window.sessionStorage.setItem(stashKey(paramName), JSON.stringify(stash));
  } catch {
    // Hết dung lượng hoặc bị chặn: chỉ mất khả năng khôi phục, không ảnh hưởng chuyển tab.
  }
};

/**
 * Tab đang mở nằm trên URL. Mỗi tab sở hữu các khóa bắt đầu bằng `<tabKey>.`
 * (xem `useV2TableUrlState`). Đổi tab thì URL chỉ còn khóa của tab đích,
 * khóa của tab cũ được cất đi và trả lại khi quay về, kể cả khi trang đã unmount giữa chừng.
 */
export function useV2ModuleTabState({
  tabKeys,
  defaultTab,
  paramName = "tab",
  sharedParams,
}: UseV2ModuleTabStateOptions) {
  const params = useV2SearchParams();
  const fromUrl = params.get(paramName);
  const fallback =
    defaultTab && tabKeys.includes(defaultTab)
      ? defaultTab
      : (tabKeys[0] ?? "");
  const activeTab = fromUrl && tabKeys.includes(fromUrl) ? fromUrl : fallback;

  const activeRef = useRef(activeTab);
  activeRef.current = activeTab;
  const sharedRef = useRef(sharedParams);
  sharedRef.current = sharedParams;
  const stash = useRef<StashByTab | null>(null);

  const setActiveTab = useCallback(
    (next: string) => {
      const current = activeRef.current;
      if (next === current) return;
      const stashed = (stash.current ??= readStash(paramName));
      updateV2SearchParams((search) => {
        const owned = `${current}.`;
        stashed[current] = [...search.entries()].filter(([key]) =>
          key.startsWith(owned),
        );
        clearV2TablePrefix(search, current);
        OVERLAY_PARAMS.forEach((name) => search.delete(name));
        swapSharedParams(
          search,
          stashed,
          sharedRef.current?.[current] ?? [],
          sharedRef.current?.[next] ?? [],
        );
        search.set(paramName, next);
        (stashed[next] ?? []).forEach(([key, value]) => search.set(key, value));
      }, "push");
      writeStash(paramName, stashed);
    },
    [paramName],
  );

  return { activeTab, setActiveTab };
}
