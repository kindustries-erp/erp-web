import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2ContextMenuItemTone,
  type V2ContextMenuItem,
} from "./V2ContextMenu.type";

export interface V2ContextMenuItemButtonProps {
  item: V2ContextMenuItem;
  onClose: () => void;
}

/** Một mục của V2ContextMenu: icon, nhãn, phím tắt (nếu có) canh phải. */
export const V2ContextMenuItemButton: React.FC<
  V2ContextMenuItemButtonProps
> = ({ item, onClose }) => (
  <V2Button
    type="button"
    role="menuitem"
    variant="ghost"
    size="xs"
    disabled={item.disabled}
    title={item.disabled ? item.disabledReason : undefined}
    aria-keyshortcuts={item.shortcut}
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
    {item.shortcut && (
      <V2Text
        as="span"
        variant="caption"
        color="muted"
        data-context-shortcut="true"
        className="ml-auto pl-4 font-mono text-[11px] whitespace-nowrap"
      >
        {item.shortcut}
      </V2Text>
    )}
  </V2Button>
);
V2ContextMenuItemButton.displayName = "V2ContextMenuItemButton";
