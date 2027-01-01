import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetPortal,
  SheetTitle,
} from "@/v2/shared/ui/sheet";
import { FLOATING_OVERLAY_CLASS } from "@/v2/shared/ui/floating-surface";
import { cn } from "@/v2/shared/utils/cn";
import { isEscapeClaimed } from "@/v2/shared/utils/escapeLayer";
import type { V2DrawerSheetProps } from "./V2DrawerSheet.type";

/** Vỏ Sheet dùng chung cho drawer: nối Esc/bấm nền vào onRequestClose và có tiêu đề sr-only */
export const V2DrawerSheet: React.FC<V2DrawerSheetProps> = ({
  open,
  onRequestClose,
  side,
  title,
  className,
  style,
  overlayStyle,
  hideOverlay = false,
  isOverlayTransparent = false,
  preventOutsideClose = false,
  disableEscapeDismiss = false,
  isMinimized = false,
  onPointerDown,
  children,
}) => {
  const blockDismiss = preventOutsideClose || isMinimized;

  return (
    <Sheet
      open={open}
      modal={false}
      onOpenChange={(v) => {
        if (!v && !blockDismiss) onRequestClose();
      }}
    >
      {open && !hideOverlay && !isMinimized && (
        /* Portal cùng tầng với drawer: khung nội dung của theme Modern giới hạn vùng fixed */
        <SheetPortal>
          <div
            data-v2-sheet-overlay
            className={cn(
              "fixed inset-0 z-[450] animate-fade-in-0",
              isOverlayTransparent
                ? "bg-transparent transition-colors duration-200"
                : FLOATING_OVERLAY_CLASS,
            )}
            style={overlayStyle}
            onClick={() => {
              if (!blockDismiss) onRequestClose();
            }}
          />
        </SheetPortal>
      )}
      <SheetContent
        side={side}
        hideCloseButton
        hideOverlay
        onPointerDown={onPointerDown}
        className={cn(className, isMinimized && "!hidden")}
        style={style}
        aria-hidden={isMinimized ? true : undefined}
        data-v2-drawer-minimized={isMinimized ? "true" : undefined}
        onInteractOutside={(e) => {
          if (blockDismiss) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          e.preventDefault();
        }}
        onFocusOutside={(e) => {
          e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (blockDismiss || disableEscapeDismiss || isEscapeClaimed(e))
            e.preventDefault();
        }}
      >
        <SheetTitle className="sr-only">{title}</SheetTitle>
        {children}
      </SheetContent>
    </Sheet>
  );
};
