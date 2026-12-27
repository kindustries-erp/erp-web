import * as React from "react";
import { X, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverClose,
} from "@/v2/shared/ui/popover";
import { useV2OverlayZIndex } from "@/v2/shared/context/V2DrawerLayerContext";
import { cn } from "@/v2/shared/utils/cn";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import { V2PopoverProps } from "./V2Popover.type";

const stopScrollPropagation = (event: React.SyntheticEvent) =>
  event.stopPropagation();

const preventAutoFocus = (event: Event) => event.preventDefault();

export const V2PopoverDesktop: React.FC<V2PopoverProps> = ({
  trigger,
  children,
  content,
  open,
  onOpenChange,
  side = V2PopoverSide.BOTTOM,
  align = V2PopoverAlign.CENTER,
  sideOffset = 8,
  glass = true,
  arrow = true,
  title,
  hideCloseButton = false,
  closeAriaLabel = "Đóng popover",
  className,
  triggerClassName,
  modal = false,
  persistent = false,
  onInteractOutside,
  disableAutoFocus = false,
  onEscapeKeyDown,
  style,
  portalContainer,
}) => {
  const triggerNode = trigger ?? children;
  const zIndex = useV2OverlayZIndex(450);

  const handleOpenChange = (nextOpen: boolean) => {
    if (persistent && !nextOpen) return;
    onOpenChange?.(nextOpen);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange} modal={modal}>
      <PopoverTrigger asChild className={triggerClassName}>
        {triggerNode}
      </PopoverTrigger>
      <PopoverContent
        container={portalContainer}
        side={side}
        align={align}
        sideOffset={sideOffset}
        onFocusOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (persistent) {
            e.preventDefault();
            return;
          }
          onInteractOutside?.(e);
        }}
        onPointerDownOutside={
          persistent ? (e) => e.preventDefault() : undefined
        }
        onEscapeKeyDown={
          persistent ? (e) => e.preventDefault() : onEscapeKeyDown
        }
        onOpenAutoFocus={disableAutoFocus ? preventAutoFocus : undefined}
        onCloseAutoFocus={disableAutoFocus ? preventAutoFocus : undefined}
        // Popover portal ra <body>, nằm ngoài vùng khóa cuộn của Dialog modal (drawer): react-remove-scroll
        // chặn wheel/touchmove ở document. Dừng lan sự kiện tại đây để danh sách trong popover cuộn được.
        onWheel={stopScrollPropagation}
        onTouchMove={stopScrollPropagation}
        style={{ pointerEvents: "auto", ...(zIndex && { zIndex }), ...style }}
        className={cn(
          // Non-modal popover portals to <body>; a modal Dialog (e.g. drawer) sets body pointer-events:none, so re-enable clicks here.
          // Trên lớp nền drawer v1 (z-400): popover mở từ trong drawer phải nằm trên, không bị che
          "pointer-events-auto relative z-[450] min-w-[240px] max-w-[420px] p-4 text-foreground",
          glass &&
            "bg-[var(--popup-bg,rgba(246,248,252,0.72))] backdrop-blur-[var(--glass-blur,16px)] border border-[color:var(--popup-border,rgba(226,232,240,0.8))] dark:border-transparent shadow-[var(--popup-shadow)]",
          className,
        )}
      >
        {arrow && <PopoverArrow />}
        {(title || !hideCloseButton) && (
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[color:var(--item-border-subtle,var(--border))]">
            {title ? (
              <V2Text variant="body-sm" weight="semibold">
                {title}
              </V2Text>
            ) : (
              <div />
            )}
            {!hideCloseButton && (
              <PopoverClose
                aria-label={closeAriaLabel}
                onClick={persistent ? () => onOpenChange?.(false) : undefined}
                className="rounded-md p-1 opacity-70 hover:opacity-100 hover:bg-surface-hover text-muted-fg hover:text-foreground cursor-pointer transition-opacity"
              >
                <V2Icon icon={X} size={14} />
              </PopoverClose>
            )}
          </div>
        )}
        <div className="text-xs leading-relaxed">{content}</div>
      </PopoverContent>
    </Popover>
  );
};
V2PopoverDesktop.displayName = "V2PopoverDesktop";
