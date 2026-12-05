import type { PageKey } from "@/shared/types";
import { pathToPage } from "@/shared/utils/pageUrl";
import { useAppStore } from "./appStore";

const ENTRY_PATHS = new Set(["/", "/login"]);

const readRedirect = (search: string): string | null => {
  const target = new URLSearchParams(search).get("redirect");
  // Chỉ nhận đường dẫn nội bộ.
  if (!target || !target.startsWith("/") || target.startsWith("//"))
    return null;
  return target;
};

/**
 * Đặt URL và tab đích ngay trước khi vào shell sau đăng nhập: ưu tiên
 * `?redirect=`, nếu đang ở `/` hoặc `/login` thì mở trang đầu tiên được phép.
 * `firstPage = "dashboard"` nghĩa là không có trang nào (hoặc chưa tải được quyền).
 */
export function applyLoginLanding(firstPage: PageKey): void {
  const { pathname, search } = window.location;
  const redirect = readRedirect(search);
  if (redirect) {
    const url = new URL(redirect, window.location.origin);
    window.history.replaceState(null, "", redirect);
    const parsed = pathToPage(url.pathname, url.search);
    if (parsed) {
      useAppStore
        .getState()
        .syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
    }
    return;
  }
  if (!ENTRY_PATHS.has(pathname) || firstPage === "dashboard") return;
  useAppStore.getState().resetTabsToDefault(firstPage, true);
}
