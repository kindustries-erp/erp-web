import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import {
  getFx570InstanceId,
  getFx570SlotOfElement,
  minimizeFx570Calculator,
  openNewFx570Calculator,
  returnFx570Focus,
  toggleFx570FromShortcut,
} from "@/v2/shared/utils/fx570Launcher";
import { matchV2Fx570Shortcut } from "@/v2/shared/utils/matchV2Fx570Shortcut";

/**
 * Phím tắt máy tính fx-570ES trên toàn app: Alt+C bật/thu, Alt+Shift+C mở thêm máy,
 * Esc thu máy đang giữ con trỏ. Ô nhập số tự xử lý Alt+C trước để gắn ô làm đích.
 */
export function useV2Fx570Shortcuts(): void {
  const { t } = useV2Translation();

  React.useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const action = matchV2Fx570Shortcut(event);
      if (!action || event.defaultPrevented) return;
      event.preventDefault();
      if (event.repeat) return;
      const title = t("v2.fx570Calculator.title", "CASIO fx-570ES");
      if (action === "openNew") openNewFx570Calculator(title);
      else toggleFx570FromShortcut(title);
    };

    // Nghe ở pha capture trên window: drawer và modal nghe Esc trên document nên không bị đóng theo.
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      const slot = getFx570SlotOfElement(event.target);
      // Ô ghi chú và ô tìm nhật ký dùng Esc riêng.
      if (!slot || event.target instanceof HTMLInputElement) return;
      event.preventDefault();
      event.stopPropagation();
      const entry =
        useV2MiniViewStore.getState().entries[getFx570InstanceId(slot)];
      if (entry?.isPinned) returnFx570Focus(slot);
      else minimizeFx570Calculator(slot);
    };

    window.addEventListener("keydown", handleShortcut);
    window.addEventListener("keydown", handleEscape, true);
    return () => {
      window.removeEventListener("keydown", handleShortcut);
      window.removeEventListener("keydown", handleEscape, true);
    };
  }, [t]);
}
