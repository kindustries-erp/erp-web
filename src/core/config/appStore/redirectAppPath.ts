import { useAppStore } from "./appStore";

/**
 * Chuyển hướng một trang đã gộp vào trang khác: thay URL hiện tại (không thêm bước Back),
 * để bộ đồng bộ URL của `App` mở trang đích, rồi đóng tab của trang cũ.
 */
export function redirectAppPath(fromPage: string, path: string) {
  window.history.replaceState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
  useAppStore.getState().closeTab(fromPage);
}
