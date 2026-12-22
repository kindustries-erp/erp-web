import { useLayoutEffect } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { pageToPath, pathToPage } from "@/shared/utils/pageUrl";
import { useAppStore } from "./appStore";
import { getFirstPermittedPage } from "./getFirstPermittedPage";
import { ENTRY_PATHS, normalizePath } from "./shellFallback";

/**
 * Sau đăng xuất / hết phiên, store xoá hết tab nhưng URL có thể vẫn giữ nguyên.
 * Khi đăng nhập lại mà không có tab active thì dựng lại tab từ URL (hoặc trang
 * đầu tiên được phân quyền). Chạy bằng layout effect để tab có trước khi trình
 * duyệt vẽ. URL lạ vẫn giữ 404.
 */
export function useEnsureActiveTab(): void {
  const isLoggedIn = useAppStore((s) => s.isLoggedIn);
  const openTabs = useAppStore((s) => s.openTabs);
  const currentInstanceId = useAppStore((s) => s.currentInstanceId);
  const permissionCount = useAuthStore(
    (s) => s.effectivePermissions?.length ?? 0,
  );

  useLayoutEffect(() => {
    const app = useAppStore.getState();
    if (!app.isLoggedIn) return;
    if (app.currentPage === "home") return;
    if (app.openTabs.some((t) => t.instanceId === app.currentInstanceId))
      return;

    const { pathname, search } = window.location;
    // /v2/* do V2App tự định tuyến.
    if (pathname.startsWith("/v2")) return;

    if (!ENTRY_PATHS.has(normalizePath(pathname))) {
      const parsed = pathToPage(pathname, search);
      if (parsed && parsed.page !== "dashboard") {
        app.syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
      }
      return;
    }

    // Còn tab cũ thì mở lại tab đó, không xoá.
    const kept = app.openTabs.find((t) => t.pageKey !== "dashboard");
    if (kept) {
      window.history.replaceState(
        null,
        "",
        kept.url || pageToPath(kept.pageKey),
      );
      app.syncFromUrl(kept.pageKey, undefined, kept.instanceIndex);
      return;
    }

    // Đợi quyền tải xong mới chọn trang mặc định.
    if (permissionCount === 0) return;
    const page = getFirstPermittedPage();
    if (page === "dashboard") return;
    window.history.replaceState(null, "", pageToPath(page));
    app.resetTabsToDefault(page, false);
  }, [isLoggedIn, openTabs, currentInstanceId, permissionCount]);
}
