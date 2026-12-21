import { useCallback, useState } from "react";

export enum HomeViewMode {
  HUB = "hub",
  CANVAS = "canvas",
}

const STORAGE_KEY = "erp-home-view-mode";

const readStoredMode = (): HomeViewMode => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === HomeViewMode.CANVAS ? HomeViewMode.CANVAS : HomeViewMode.HUB;
  } catch {
    return HomeViewMode.HUB;
  }
};

/** Lưu và chuyển đổi chế độ xem Trang chủ Desktop (Bản đồ phân hệ hoặc Sơ đồ Canvas). */
export function useHomeViewMode() {
  const [viewMode, setViewModeState] = useState<HomeViewMode>(readStoredMode);

  const setViewMode = useCallback((next: HomeViewMode) => {
    setViewModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Bỏ qua khi không truy cập được localStorage (SSR / chế độ riêng tư).
    }
  }, []);

  return { viewMode, setViewMode };
}
