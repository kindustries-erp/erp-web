import * as React from "react";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { getFx570MiniViewStatus } from "@/v2/shared/utils/fx570Launcher";
import { useV2ModalIsolation } from "./useV2ModalIsolation";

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
  onOpenChange: (open: boolean) => void;
}

/**
 * Hộp thoại khóa nền như modal thường, và tạm nhả khi máy tính fx-570ES đang mở để gõ được
 * vào máy tính. Radix Dialog luôn chạy `modal={false}` nên bật/tắt khóa không dựng lại nội dung.
 */
export function useV2ModalFloatingToolBridge({
  open,
  modal,
  hideOverlay,
  disableInteractOutsideClose,
  onOpenChange,
}: UseV2ModalFloatingToolBridgeOptions) {
  const hasOpenCalculator = useV2MiniViewStore(
    (s) => getFx570MiniViewStatus(s.entries).isOpen,
  );
  const [content, setContent] = React.useState<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLElement | null>(null);
  const backdropRef = React.useRef<HTMLDivElement>(null);
  contentRef.current = content;

  useV2ModalIsolation({
    active: open && modal && !hasOpenCalculator,
    content,
    backdropRef,
  });

  const hasBackdrop = modal && !hideOverlay;
  const handleOutsideEvent = React.useCallback(
    (e: { target: EventTarget | null; preventDefault: () => void }) => {
      if (
        hasBackdrop ||
        disableInteractOutsideClose ||
        isFloatingMiniViewTarget(e.target)
      ) {
        e.preventDefault();
      }
    },
    [hasBackdrop, disableInteractOutsideClose],
  );

  const handleBackdropDismiss = () => {
    if (!disableInteractOutsideClose) onOpenChange(false);
  };

  return {
    setContent,
    handleOutsideEvent,
    hasBackdrop,
    backdropProps: {
      open,
      released: hasOpenCalculator,
      contentRef,
      backdropRef,
      onDismiss: handleBackdropDismiss,
    },
  };
}
