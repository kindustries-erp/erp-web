import * as React from "react";
import { ChevronRight } from "lucide-react";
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
import { MegaMenuGroupCard, MegaMenuLeafItem } from "../v2-top-nav-mega-menu";
import type { V2BreadcrumbCascadeProps } from "./V2Breadcrumb.type";

/**
 * Menu hai cột của một cấp breadcrumb: trái là các mục ngang hàng, phải là mục
 * con của mục đang rê chuột, focus hoặc chọn.
 */
export const V2BreadcrumbCascade: React.FC<V2BreadcrumbCascadeProps> = ({
  menu,
  onClose,
}) => {
  const { items } = menu.section;
  const [selectedId, setSelectedId] = React.useState(menu.activeId);
  const listRef = React.useRef<HTMLDivElement>(null);
  const selected = items.find((item) => item.id === selectedId);
  const children = selected?.children ?? [];
  const leaves = children.filter((item) => !item.children?.length);
  const groups = children.filter((item) => item.children?.length);

  const navigate = (item: V2NavItem) => {
    menu.onNavigate(item);
    onClose();
  };

  const leftGroups = splitNavItemsByVersion(items);
  const rightLeafGroups = splitNavItemsByVersion(leaves);

  const renderLeftItem = (item: V2NavItem) => {
    const hasChildren = Boolean(item.children?.length);
    const preview = hasChildren ? () => setSelectedId(item.id) : undefined;
    return (
      <V2Button
        key={item.id}
        type="button"
        variant="ghost"
        size="sm"
        title={formatV2TopNavLabel(item.label)}
        data-testid={`breadcrumb-level-item-${item.id}`}
        aria-current={item.id === menu.activeId ? "true" : undefined}
        aria-expanded={hasChildren ? item.id === selectedId : undefined}
        onMouseEnter={preview}
        // Popover tự focus mục đầu khi mở: chỉ đổi khi focus đi giữa các mục.
        onFocus={(e) => {
          if (listRef.current?.contains(e.relatedTarget)) preview?.();
        }}
        onClick={preview ?? (() => navigate(item))}
        className={cn(
          "w-full justify-start gap-2 px-2 text-left",
          item.id === selectedId
            ? V2_TOP_NAV_ITEM_ACTIVE_CLASS
            : V2_TOP_NAV_ITEM_IDLE_CLASS,
        )}
      >
        <V2Icon icon={item.icon} size={16} className="shrink-0" />
        <V2Text
          as="span"
          variant="body-sm"
          truncate
          className="flex-1 text-inherit font-inherit"
        >
          {formatV2TopNavLabel(item.label)}
        </V2Text>
        {hasChildren && (
          <V2Icon
            icon={ChevronRight}
            size={14}
            className="shrink-0 opacity-60"
          />
        )}
      </V2Button>
    );
  };

  const renderLeavesGrid = (list: V2NavItem[]) => (
    <div className="grid grid-cols-1 gap-x-2 gap-y-0.5 md:grid-cols-2">
      {list.map((leaf) => (
        <MegaMenuLeafItem
          key={leaf.id}
          item={leaf}
          isActive={leaf.id === menu.currentId}
          onSelect={navigate}
        />
      ))}
    </div>
  );

  return (
    <div
      data-testid="v2-breadcrumb-cascade"
      className="grid h-[min(65vh,26rem)] grid-cols-[38%_1fr] text-foreground sm:grid-cols-[14rem_1fr]"
    >
      <div
        ref={listRef}
        className="min-h-0 space-y-0.5 overflow-y-auto border-r border-border p-2"
      >
        {leftGroups.hasBoth ? (
          <>
            {leftGroups.v1Items.map(renderLeftItem)}
            <V2Divider
              orientation="horizontal"
              data-testid="breadcrumb-cascade-left-version-divider"
              className="my-1.5"
            />
            {leftGroups.v2Items.map(renderLeftItem)}
          </>
        ) : (
          items.map(renderLeftItem)
        )}
      </div>
      <div
        data-testid="breadcrumb-level-children"
        className="min-h-0 space-y-2 overflow-y-auto p-2"
      >
        {leaves.length > 0 &&
          (rightLeafGroups.hasBoth ? (
            <div className="space-y-2">
              {renderLeavesGrid(rightLeafGroups.v1Items)}
              <V2Divider
                orientation="horizontal"
                data-testid="breadcrumb-cascade-right-version-divider"
              />
              {renderLeavesGrid(rightLeafGroups.v2Items)}
            </div>
          ) : (
            renderLeavesGrid(leaves)
          ))}
        {groups.length > 0 && (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {groups.map((group) => (
              <MegaMenuGroupCard
                key={group.id}
                title={group.label}
                items={group.children ?? []}
                activeId={menu.currentId}
                onSelect={navigate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
V2BreadcrumbCascade.displayName = "V2BreadcrumbCascade";
