import React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import {
  V2Icon,
  Calculator,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Layers,
  Pin,
} from "@/v2/shared/components/atoms/v2-icon";
import type { V2SearchItem } from "./V2UniversalSearchModal.type";

export interface V2UniversalSearchResultRowProps {
  item: V2SearchItem;
  isSelected: boolean;
  copiedCalculator?: boolean;
  onSelect: (item: V2SearchItem) => void;
  onOpenFloatingCalculator?: (item: V2SearchItem) => void;
  onHover: () => void;
}

/** Một dòng kết quả trong Ctrl+K: icon, nhãn, trạng thái tab (nếu là tab đang mở) và danh mục */
export const V2UniversalSearchResultRow: React.FC<
  V2UniversalSearchResultRowProps
> = ({
  item,
  isSelected,
  copiedCalculator = false,
  onSelect,
  onOpenFloatingCalculator,
  onHover,
}) => {
  const { t } = useV2Translation();
  const isOpenTab = item.section === "open-tab";
  const isCalculator = item.section === "calculator";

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
          isCalculator
            ? "text-primary opacity-100"
            : isSelected
              ? "text-foreground opacity-100"
              : "text-muted-fg opacity-75 group-hover:text-foreground group-hover:opacity-100",
        )}
      >
        {isCalculator ? (
          <V2Icon icon={Calculator} size={18} aria-hidden="true" />
        ) : (
          item.icon
        )}
      </span>

      <span className="flex-1 truncate flex items-baseline gap-1.5 min-w-0">
        {isCalculator ? (
          <>
            <V2Text
              as="span"
              variant="body-sm"
              className="text-foreground font-semibold tabular-nums"
              data-testid="search-calculator-result"
            >
              {item.title}
            </V2Text>
            {item.calculatorExpression && (
              <V2Text
                as="span"
                variant="caption"
                truncate
                className="text-muted-fg font-mono"
              >
                ({item.calculatorExpression})
              </V2Text>
            )}
          </>
        ) : (
          <>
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
          </>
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

      {isCalculator && item.calculatorActionOnly && (
        <span
          data-testid="search-calculator-open-fx570"
          className="inline-flex items-center gap-1 flex-shrink-0 text-[10px] uppercase tracking-wider font-semibold text-primary"
        >
          <V2Icon icon={ExternalLink} size={12} aria-hidden="true" />
          <V2Text as="span" variant="caption" color="inherit">
            {t("v2.universalSearch.openFx570Btn", "Mở fx-570ES")}
          </V2Text>
        </span>
      )}

      {isCalculator && !item.calculatorActionOnly && (
        <div className="inline-flex items-center gap-2 flex-shrink-0">
          <span
            data-testid="search-calculator-copy"
            className={cn(
              "inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-semibold",
              copiedCalculator ? "text-success" : "text-primary",
            )}
          >
            <V2Icon
              icon={copiedCalculator ? Check : Copy}
              size={12}
              aria-hidden="true"
            />
            <V2Text as="span" variant="caption" color="inherit">
              {copiedCalculator
                ? t("v2.universalSearch.calculatorCopied", "Đã sao chép")
                : t("v2.universalSearch.calculatorCopy", "Sao chép")}
            </V2Text>
          </span>

          {onOpenFloatingCalculator && (
            <V2Button
              type="button"
              variant="secondary"
              size="xs"
              data-testid="search-calculator-open-fx570"
              onClick={(e) => {
                e.stopPropagation();
                onOpenFloatingCalculator(item);
              }}
              className="h-6 px-2 text-[10px] font-semibold gap-1 border-0 shadow-none bg-primary/15 text-primary hover:bg-primary/25"
            >
              <V2Icon icon={ExternalLink} size={11} aria-hidden="true" />
              {t("v2.universalSearch.openFx570Btn", "Mở fx-570ES")}
            </V2Button>
          )}
        </div>
      )}

      {!isOpenTab && !isCalculator && item.category && (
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
