import { useEffect } from "react";
import { matchV2TabShortcut } from "@/v2/shared/utils/matchV2TabShortcut";

interface UseV2TabShortcutsOptions {
  enabled: boolean;
  onOpenTabs: () => void;
  onToggleTabBar?: () => void;
}

/**
 * Gắn phím tắt tab trên window: Alt+T mở popover tab, Alt+Shift+T bật/tắt thanh tab.
 * Chỉ bắt phím khi `enabled`; khi khớp thì chặn hành vi mặc định của trình duyệt.
 */
export function useV2TabShortcuts({
  enabled,
  onOpenTabs,
  onToggleTabBar,
}: UseV2TabShortcutsOptions): void {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const action = matchV2TabShortcut(event);
      if (!action) return;
      if (action === "openTabs") {
        event.preventDefault();
        onOpenTabs();
        return;
      }
      if (action === "toggleTabBar" && onToggleTabBar) {
        event.preventDefault();
        onToggleTabBar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, onOpenTabs, onToggleTabBar]);
}
