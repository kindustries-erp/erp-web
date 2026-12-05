import type { PageKey } from "@/shared/types";
import { pathToPage } from "@/shared/utils/pageUrl";

/** URL "cửa vào": trang đích phụ thuộc quyền của người dùng. */
export const ENTRY_PATHS: ReadonlySet<string> = new Set([
  "/",
  "/login",
  "/dashboard",
]);

export const normalizePath = (pathname: string): string =>
  pathname.replace(/\/+$/, "") || "/";

export type ShellFallback = "loading" | "notfound" | "forbidden";

export interface ShellFallbackInput {
  pathname: string;
  search: string;
  /** Đã có hồ sơ (kèm quyền) của người đang đăng nhập. */
  profileLoaded: boolean;
  /** Trang đầu tiên được phép; `"dashboard"` là không có trang nào. */
  firstPage: PageKey;
}

/**
 * Vẽ gì khi shell chưa có tab active. Chỉ trả `"notfound"` khi chắc chắn URL
 * không tồn tại; còn đang dựng tab hoặc chờ quyền thì là `"loading"`.
 */
export function resolveShellFallback({
  pathname,
  search,
  profileLoaded,
  firstPage,
}: ShellFallbackInput): ShellFallback {
  if (ENTRY_PATHS.has(normalizePath(pathname))) {
    if (firstPage !== "dashboard") return "loading";
    return profileLoaded ? "forbidden" : "loading";
  }
  const parsed = pathToPage(pathname, search);
  return parsed && parsed.page !== "dashboard" ? "loading" : "notfound";
}
