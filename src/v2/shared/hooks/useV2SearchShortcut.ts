import * as React from "react";
import { useV2TabPanelIsActive } from "@/v2/shared/components/molecules/v2-tab-panel/V2PageTabs.context";

interface UseV2SearchShortcutOptions {
  enabled: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

const isApplePlatform = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPod|iPhone|iPad/i.test(navigator.platform || navigator.userAgent);

/**
 * Lắng nghe `Ctrl/Cmd + F` để focus và chọn toàn bộ text trong ô tìm kiếm của tab đang active.
 * Tự bỏ qua khi đang mở modal/drawer (`role="dialog"`) để giữ nguyên tìm kiếm mặc định của trình duyệt.
 */
export function useV2SearchShortcut({
  enabled,
  inputRef,
}: UseV2SearchShortcutOptions) {
  const isActivePanel = useV2TabPanelIsActive();
  const shortcutKeys = React.useMemo(
    () => (isApplePlatform() ? ["⌘", "F"] : ["Ctrl", "F"]),
    [],
  );

  React.useEffect(() => {
    if (!enabled || !isActivePanel) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        !(event.ctrlKey || event.metaKey) ||
        event.shiftKey ||
        event.altKey ||
        event.key.toLowerCase() !== "f"
      ) {
        return;
      }

      const hasOpenDialog = Boolean(
        document.querySelector(
          '[role="dialog"][aria-modal="true"], [role="dialog"][data-state="open"]',
        ),
      );
      if (hasOpenDialog) return;

      const input = inputRef.current;
      if (!input) return;

      event.preventDefault();
      input.focus();
      input.select();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled, inputRef, isActivePanel]);

  return { shortcutKeys };
}
