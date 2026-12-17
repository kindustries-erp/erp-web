import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type { V2DrawerResizeHandleProps } from "./V2DrawerResizeHandle.type";

/**
 * Dải kéo mép trái để điều chỉnh chiều rộng Drawer trên desktop.
 * Nhấp đúp để đặt lại chiều rộng mặc định theo preset.
 */
export const V2DrawerResizeHandle: React.FC<V2DrawerResizeHandleProps> = ({
  onPointerDown,
  onDoubleClick,
  isResizing = false,
  ariaLabel = "Kéo để đổi chiều rộng",
  className,
}) => (
  <div
    role="separator"
    aria-orientation="vertical"
    aria-label={ariaLabel}
    title={ariaLabel}
    data-testid="v2-drawer-resize-handle"
    onPointerDown={onPointerDown}
    onDoubleClick={onDoubleClick}
    className={cn(
      "group/resize hidden lg:flex absolute left-0 inset-y-0 w-2 z-30",
      "items-center justify-start cursor-ew-resize select-none touch-none",
      "focus-visible:outline-none",
      className,
    )}
  >
    <span
      aria-hidden
      className={cn(
        "h-12 w-1 rounded-r-full transition-colors duration-150",
        isResizing
          ? "bg-primary opacity-100"
          : "bg-border/70 opacity-0 group-hover/resize:opacity-100 group-hover/resize:bg-primary/60",
      )}
    />
  </div>
);

V2DrawerResizeHandle.displayName = "V2DrawerResizeHandle";
