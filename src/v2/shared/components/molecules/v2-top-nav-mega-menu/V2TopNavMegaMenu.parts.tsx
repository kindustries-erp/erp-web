import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatV2TopNavLabel,
  V2_TOP_NAV_ITEM_ACTIVE_CLASS,
  V2_TOP_NAV_ITEM_IDLE_CLASS,
  type V2NavItem,
} from "@/v2/shared/types";
import { V2Button, V2Text, V2Icon } from "@/v2/shared/components/atoms";
import { V2TopNavMegaMenuVariant } from "./V2TopNavMegaMenu.type";

export function resolveMegaMenuGridVariant(
  variant: V2TopNavMegaMenuVariant,
  itemCount: number,
): Exclude<V2TopNavMegaMenuVariant, V2TopNavMegaMenuVariant.AUTO> {
  if (variant !== V2TopNavMegaMenuVariant.AUTO) return variant;
  return itemCount <= 6
    ? V2TopNavMegaMenuVariant.COMPACT
    : V2TopNavMegaMenuVariant.WIDE;
}

export function getFirstMegaMenuLeaf(
  items: V2NavItem[],
): V2NavItem | undefined {
  for (const item of items) {
    return item.children && item.children.length > 0 ? item.children[0] : item;
  }
  return undefined;
}

export function MegaMenuLeafItem({
  item,
  isActive,
  onSelect,
  onContextMenu,
}: {
  item: V2NavItem;
  isActive: boolean;
  onSelect: (item: V2NavItem) => void;
  onContextMenu?: (item: V2NavItem, e: React.MouseEvent) => void;
}) {
  return (
    <V2Button
      type="button"
      variant="ghost"
      size="sm"
      data-testid={`top-nav-mega-item-${item.id}`}
      onClick={() => onSelect(item)}
      onContextMenu={(e) => onContextMenu?.(item, e)}
      className={cn(
        "w-full justify-start gap-2.5 px-2.5 text-left transition-colors",
        isActive ? V2_TOP_NAV_ITEM_ACTIVE_CLASS : V2_TOP_NAV_ITEM_IDLE_CLASS,
      )}
    >
      <V2Icon
        icon={item.icon}
        size={18}
        className={cn(
          "shrink-0",
          isActive ? "text-foreground" : "text-muted-fg",
        )}
      />
      <V2Text
        as="span"
        variant="body"
        truncate
        className="text-sm text-inherit font-inherit flex-1"
      >
        {formatV2TopNavLabel(item.label)}
      </V2Text>
    </V2Button>
  );
}

export function MegaMenuGroupCard({
  title,
  items,
  activeId,
  onSelect,
  onContextMenu,
}: {
  title?: string;
  items: V2NavItem[];
  activeId?: string;
  onSelect: (item: V2NavItem) => void;
  onContextMenu?: (item: V2NavItem, e: React.MouseEvent) => void;
}) {
  return (
    <div className="rounded-xl bg-[color:var(--background)] border border-[color:var(--item-border,var(--border))] p-2.5 space-y-0.5">
      {title && (
        <V2Text
          as="div"
          variant="caption"
          color="muted"
          weight="semibold"
          className="px-2 pb-0.5 text-xs"
        >
          {formatV2TopNavLabel(title)}
        </V2Text>
      )}
      <div className="space-y-0.5">
        {items.map((leaf) => (
          <MegaMenuLeafItem
            key={leaf.id}
            item={leaf}
            isActive={activeId === leaf.id}
            onSelect={onSelect}
            onContextMenu={onContextMenu}
          />
        ))}
      </div>
    </div>
  );
}
