import * as React from "react";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { FX570_MINI_VIEW_INSTANCE_ID } from "@/v2/shared/utils/fx570Launcher";

const MINI_VIEW_CARD_SELECTOR = '[data-testid^="v2-mini-view-card-"]';

function isFloatingMiniViewTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest(MINI_VIEW_CARD_SELECTOR))
  );
}

export interface UseV2ModalFloatingToolBridgeOptions {
  open: boolean;
  modal: boolean;
  hideOverlay: boolean;
  disableInteractOutsideClose: boolean;
}

/**
 * Khi máy tính nổi fx-570ES đang mở bên trên một V2Modal, tạm chuyển Dialog sang `modal={false}`
 * để Radix FocusScope không giật focus hoặc khóa pointer-events của máy tính, nhưng vẫn giữ lớp
 * phủ nền và chặn click vào máy tính làm đóng nhầm modal bên dưới.
 */
export function useV2ModalFloatingToolBridge({
  open,
  modal,
  hideOverlay,
  disableInteractOutsideClose,
}: UseV2ModalFloatingToolBridgeOptions) {
  const hasOpenCalculator = useV2MiniViewStore((s) =>
    Boolean(
      s.entries[FX570_MINI_VIEW_INSTANCE_ID] &&
      !s.entries[FX570_MINI_VIEW_INSTANCE_ID].isMinimized,
    ),
  );

  const releaseForFloatingTool = open && modal && hasOpenCalculator;
  const effectiveModal = releaseForFloatingTool ? false : modal;
  const effectiveHideOverlay = releaseForFloatingTool ? true : hideOverlay;
  const renderManualBackdrop = releaseForFloatingTool && !hideOverlay;

  const handleOutsideEvent = React.useCallback(
    (e: { target: EventTarget | null; preventDefault: () => void }) => {
      if (disableInteractOutsideClose || isFloatingMiniViewTarget(e.target)) {
        e.preventDefault();
      }
    },
    [disableInteractOutsideClose],
  );

  return {
    effectiveModal,
    effectiveHideOverlay,
    renderManualBackdrop,
    handleOutsideEvent,
  };
}
