import React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Text } from "@/v2/shared/components/atoms";
import { V2Icon, Eye, Layers, Pin } from "@/v2/shared/components/atoms/v2-icon";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

export interface V2UniversalSearchResultRowProps {
  item: V2SearchItem;
  isSelected: boolean;
  onSelect: (item: V2SearchItem) => void;
  onHover: () => void;
}

/** Một dòng kết quả trong Ctrl+K: icon, nhãn, trạng thái tab (nếu là tab đang mở) và danh mục */
export const V2UniversalSearchResultRow: React.FC<
  V2UniversalSearchResultRowProps
> = ({ item, isSelected, onSelect, onHover }) => {
  const { t } = useV2Translation();
  const isOpenTab = item.section === "open-tab";

  const statusLabel = isOpenTab
    ? item.isActive
      ? t("v2.universalSearch.badgeActive", "Đang xem")
      : t("v2.universalSearch.badgeOpen", "Đang mở")
    : undefined;

  return (
    <div
      data-selected={isSelected ? "true" : "false"}
      className={cn(
        "group flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-sm transition-all duration-150 select-none",
        isSelected
          ? "bg-[color:var(--popup-bg-hover,var(--surface-hover))] text-foreground shadow-xs"
          : "text-foreground hover:bg-[color:var(--popup-bg-hover,var(--surface-hover))]",
      )}
      onClick={() => onSelect(item)}
      onMouseEnter={onHover}
    >
      <span
        className={cn(
          "flex-shrink-0 transition-colors",
          isSelected
            ? "text-foreground opacity-100"
            : "text-muted-fg opacity-75 group-hover:text-foreground group-hover:opacity-100",
        )}
      >
        {item.icon}
      </span>

      <span className="flex-1 truncate flex items-baseline gap-1.5 min-w-0">
        <V2Text
          as="span"
          variant="body-sm"
          truncate
          className={cn(
            "text-foreground transition-colors",
            isSelected && "font-semibold",
          )}
        >
          {item.title}
        </V2Text>
        {item.group && !isOpenTab && (
          <V2Text
            as="span"
            variant="caption"
            className="text-muted-fg font-normal truncate"
          >
            • {item.group}
          </V2Text>
        )}
      </span>

      {isOpenTab && item.isPinned && (
        <>
          <V2Icon
            icon={Pin}
            size={12}
            className="shrink-0 text-muted-fg"
            aria-hidden="true"
          />
          <V2Text as="span" variant="caption" className="sr-only">
            {t("v2.universalSearch.badgePinned", "Đã ghim")}
          </V2Text>
        </>
      )}

      {statusLabel && (
        <span
          data-testid="search-open-tab-status"
          className={cn(
            "inline-flex items-center gap-1 flex-shrink-0",
            item.isActive ? "text-primary" : "text-muted-fg",
          )}
        >
          <V2Icon
            icon={item.isActive ? Eye : Layers}
            size={12}
            aria-hidden="true"
          />
          <V2Text
            as="span"
            variant="caption"
            className="text-[10px] uppercase tracking-wider font-semibold"
          >
            {statusLabel}
          </V2Text>
        </span>
      )}

      {!isOpenTab && item.category && (
        <V2Text
          as="span"
          variant="caption"
          className={cn(
            "text-[10px] uppercase tracking-wider font-semibold flex-shrink-0 transition-colors",
            isSelected
              ? "text-foreground opacity-80"
              : "text-muted-fg group-hover:text-foreground group-hover:opacity-80",
          )}
        >
          {item.category}
        </V2Text>
      )}
    </div>
  );
};
