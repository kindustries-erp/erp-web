import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/v2/shared/utils/cn";
import { claimEscape } from "@/v2/shared/utils/escapeLayer";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2ContextMenuItemButton } from "./V2ContextMenuItemButton";
import {
  V2ContextMenuPlacement,
  type V2ContextMenuProps,
} from "./V2ContextMenu.type";

const VIEWPORT_GAP = 8;
const ITEM_HEIGHT = 32;
const SEPARATOR_HEIGHT = 9;
const CONTAINER_PADDING = 8;

/**
 * Context menu chuẩn V2 dùng V2 atoms (`V2Button`, `V2Icon`, `V2Text`, `V2Divider`)
 * và semantic theme tokens (`--popup-bg`, `--popup-border`, `--popup-bg-hover`).
 */
export const V2ContextMenu: React.FC<V2ContextMenuProps> = ({
  position,
  groups,
  onClose,
  placement = V2ContextMenuPlacement.AUTO,
  minWidth = 204,
  className,
  portalContainer,
  autoFocus = false,
  ...props
}) => {
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!position) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        claimEscape(event);
        onClose();
      }
    };

    const handleOutside = (event: Event) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      onClose();
    };

    const timer = setTimeout(() => {
      // Pha capture trên window: đánh dấu trước khi drawer bên dưới nghe thấy Esc.
      window.addEventListener("keydown", handleKeyDown, true);
      window.addEventListener("click", handleOutside);
      window.addEventListener("contextmenu", handleOutside, { capture: true });
    }, 0);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("click", handleOutside);
      window.removeEventListener("contextmenu", handleOutside, {
        capture: true,
      });
    };
  }, [position, onClose]);

  React.useEffect(() => {
    if (!position || !autoFocus) return;
    menuRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')
      ?.focus();
  }, [position, autoFocus]);

  const visibleGroups = React.useMemo(
    () => groups.filter((group) => group.items.length > 0),
    [groups],
  );

  if (!position || visibleGroups.length === 0) return null;

  const totalItems = visibleGroups.reduce((acc, g) => acc + g.items.length, 0);
  const estimatedHeight =
    totalItems * ITEM_HEIGHT +
    Math.max(0, visibleGroups.length - 1) * SEPARATOR_HEIGHT +
    CONTAINER_PADDING;

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1280;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 768;

  const left = Math.max(
    VIEWPORT_GAP,
    Math.min(position.x, viewportWidth - minWidth - VIEWPORT_GAP),
  );

  const shouldUseBottom =
    placement === V2ContextMenuPlacement.BOTTOM ||
    (placement === V2ContextMenuPlacement.AUTO &&
      position.y > viewportHeight / 2 &&
      position.y + estimatedHeight + VIEWPORT_GAP > viewportHeight);

  const positionStyle: React.CSSProperties = shouldUseBottom
    ? {
        left,
        bottom: Math.max(40, viewportHeight - position.y + 4),
        minWidth,
      }
    : {
        left,
        top: Math.max(
          VIEWPORT_GAP,
          Math.min(position.y, viewportHeight - estimatedHeight - VIEWPORT_GAP),
        ),
        minWidth,
      };

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      data-testid="v2-context-menu"
      style={positionStyle}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
      className={cn(
        "fixed z-[10000] rounded-xl p-1 select-none backdrop-blur-xl",
        "bg-[var(--popup-bg,hsl(var(--popover)))]",
        "border border-[color:var(--popup-border,hsl(var(--border)))]",
        "shadow-[0_14px_32px_-6px_rgba(0,0,0,0.24),0_4px_12px_-2px_rgba(0,0,0,0.12)]",
        className,
      )}
      {...props}
    >
      {visibleGroups.map((group, groupIndex) => (
        <React.Fragment key={group.id}>
          {groupIndex > 0 && (
            <V2Divider
              orientation="horizontal"
              className="my-1 mx-1.5 bg-[color:var(--popup-border,hsl(var(--border)))] opacity-70"
            />
          )}
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => (
              <V2ContextMenuItemButton
                key={item.id}
                item={item}
                onClose={onClose}
              />
            ))}
          </div>
        </React.Fragment>
      ))}
    </div>,
    portalContainer ?? document.body,
  );
};

V2ContextMenu.displayName = "V2ContextMenu";
