import { useEffect } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { pageToPath, pathToPage } from "@/shared/utils/pageUrl";
import { useAppStore } from "./appStore";
import { getFirstPermittedPage } from "./getFirstPermittedPage";

const ENTRY_PATHS = new Set(["/", "/login", "/dashboard"]);

/**
 * Sau đăng xuất / hết phiên, store xoá hết tab nhưng URL có thể vẫn giữ nguyên.
 * Khi đăng nhập lại mà không có tab active thì dựng lại tab từ URL (hoặc trang
 * đầu tiên được phân quyền), tránh rơi vào 404. URL lạ vẫn giữ 404.
 */
export function useEnsureActiveTab(): void {
  const isLoggedIn = useAppStore((s) => s.isLoggedIn);
  const openTabs = useAppStore((s) => s.openTabs);
  const currentInstanceId = useAppStore((s) => s.currentInstanceId);
  const permissionCount = useAuthStore(
    (s) => s.effectivePermissions?.length ?? 0,
  );

  useEffect(() => {
    // Đọc state mới nhất: effect đồng bộ URL của App có thể vừa mở tab xong.
    const app = useAppStore.getState();
    if (!app.isLoggedIn) return;
    if (app.openTabs.some((t) => t.instanceId === app.currentInstanceId))
      return;

    const { pathname, search } = window.location;
    // /v2/* do V2App tự định tuyến.
    if (pathname.startsWith("/v2")) return;

    const path = pathname.replace(/\/+$/, "") || "/";
    if (!ENTRY_PATHS.has(path)) {
      const parsed = pathToPage(pathname, search);
      if (parsed && parsed.page !== "dashboard") {
        app.syncFromUrl(parsed.page, parsed.tab, parsed.instanceIndex);
      }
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
