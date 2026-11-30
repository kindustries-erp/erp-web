import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2ContextMenuItemTone,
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
  ...props
}) => {
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!position) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const handleOutside = (event: Event) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) return;
      onClose();
    };

    const timer = setTimeout(() => {
      window.addEventListener("keydown", handleKeyDown);
      window.addEventListener("click", handleOutside);
      window.addEventListener("contextmenu", handleOutside, { capture: true });
    }, 0);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("click", handleOutside);
      window.removeEventListener("contextmenu", handleOutside, {
        capture: true,
      });
    };
  }, [position, onClose]);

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
              <V2Button
                key={item.id}
                type="button"
                role="menuitem"
                variant="ghost"
                size="xs"
                disabled={item.disabled}
                title={item.disabled ? item.disabledReason : undefined}
                onClick={() => {
                  if (item.disabled) return;
                  item.onClick();
                  onClose();
                }}
                className={cn(
                  "w-full h-auto justify-start gap-2 px-2.5 py-1.5 rounded-lg text-left font-normal",
                  "text-foreground hover:bg-[var(--popup-bg-hover,hsl(var(--accent)))] hover:text-foreground",
                  item.tone === V2ContextMenuItemTone.DESTRUCTIVE &&
                    "text-destructive hover:text-destructive",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                )}
              >
                {item.icon && (
                  <V2Icon
                    icon={item.icon}
                    size={14}
                    className="flex-shrink-0 opacity-75"
                    aria-hidden="true"
                  />
                )}
                <V2Text
                  as="span"
                  variant="body-sm"
                  className="text-xs text-inherit leading-snug whitespace-nowrap"
                >
                  {item.label}
                </V2Text>
              </V2Button>
            ))}
          </div>
        </React.Fragment>
      ))}
    </div>,
    document.body,
  );
};

V2ContextMenu.displayName = "V2ContextMenu";
