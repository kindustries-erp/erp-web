import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatV2TopNavLabel,
  splitNavItemsByVersion,
  V2_TOP_NAV_ITEM_ACTIVE_CLASS,
  V2_TOP_NAV_ITEM_IDLE_CLASS,
  type V2NavItem,
} from "@/v2/shared/types";
import {
  V2Button,
  V2Divider,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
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

export function MegaMenuDirectGrid({
  items,
  gridClassName,
  activeId,
  onSelect,
  onContextMenu,
}: {
  items: V2NavItem[];
  gridClassName: string;
  activeId?: string;
  onSelect: (item: V2NavItem) => void;
  onContextMenu?: (item: V2NavItem, e: React.MouseEvent) => void;
}) {
  const { v1Items, v2Items, hasBoth } = splitNavItemsByVersion(items);
  const renderGrid = (list: V2NavItem[]) => (
    <div className={gridClassName}>
      {list.map((it) => (
        <MegaMenuLeafItem
          key={it.id}
          item={it}
          isActive={activeId === it.id}
          onSelect={onSelect}
          onContextMenu={onContextMenu}
        />
      ))}
    </div>
  );

  if (!hasBoth) return renderGrid(items);

  return (
    <div className="space-y-2">
      {renderGrid(v1Items)}
      <V2Divider
        orientation="horizontal"
        data-testid="mega-menu-version-divider"
      />
      {renderGrid(v2Items)}
    </div>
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
  const { v1Items, v2Items, hasBoth } = splitNavItemsByVersion(items);
  const renderLeaves = (list: V2NavItem[]) => (
    <div className="space-y-0.5">
      {list.map((leaf) => (
        <MegaMenuLeafItem
          key={leaf.id}
          item={leaf}
          isActive={activeId === leaf.id}
          onSelect={onSelect}
          onContextMenu={onContextMenu}
        />
      ))}
    </div>
  );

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
      {hasBoth ? (
        <div className="space-y-1.5">
          {renderLeaves(v1Items)}
          <V2Divider
            orientation="horizontal"
            data-testid="mega-menu-group-version-divider"
          />
          {renderLeaves(v2Items)}
        </div>
      ) : (
        renderLeaves(items)
      )}
    </div>
  );
}
