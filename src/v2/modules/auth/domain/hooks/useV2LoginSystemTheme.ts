import { useEffect } from "react";
import { applyV2Theme, V2ThemeEnum } from "@/v2/shared/theme";

/**
 * Ép áp dụng theme Theo hệ thống (SYSTEM) cho trang đăng nhập khi chưa login,
 * đồng thời lắng nghe thay đổi Light/Dark từ OS/Browser theo thời gian thực.
 */
export function useV2LoginSystemTheme(): void {
  useEffect(() => {
    applyV2Theme(V2ThemeEnum.SYSTEM);

    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      applyV2Theme(V2ThemeEnum.SYSTEM);
    };

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", handleChange);
      return () => media.removeEventListener("change", handleChange);
    }

    if ("addListener" in media && typeof media.addListener === "function") {
      media.addListener(handleChange);
      return () => media.removeListener(handleChange);
    }
  }, []);
}
