import { useAppStore } from "./appStore";

/**
 * Mở một đường dẫn trong app (kèm tab hoặc tham số): giữ URL của tab đang rời,
 * rồi để bộ đồng bộ URL của `App` (nghe `popstate`) chuyển tab.
 */
export function openAppPath(path: string) {
  const store = useAppStore.getState();
  store.updateCurrentTabUrl(
    store.currentInstanceId,
    window.location.pathname + window.location.search,
  );
  window.history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
