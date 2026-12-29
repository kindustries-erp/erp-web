import * as React from "react";
import { ChevronRight, Pin, PinOff, X } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2FilterRowProps } from "./V2FilterCard.type";

/** Chừa chỗ bên phải cho 0-3 nút trên dòng: 28px mỗi nút, màn hình cảm ứng 44px */
const BUTTONS_PADDING = ["", "pr-7", "pr-14", "pr-[5.25rem]"];
const TOUCH_BUTTONS_PADDING = ["", "pr-11", "pr-[5.5rem]", "pr-[8.25rem]"];

/** Một cột trong danh sách lọc phẳng: tên, giá trị đang lọc và nút gỡ nằm trên cùng một dòng. */
export const V2FilterRow: React.FC<V2FilterRowProps> = ({
  columnKey,
  title,
  summary = "",
  onClear,
  action,
  pinned = false,
  onTogglePin,
  open,
  onOpenChange,
  touch = false,
  children,
  className,
}) => {
  const { t } = useV2Translation();
  const active = summary !== "";
  const clearable = active && Boolean(onClear);
  const buttonCount = [clearable, action, onTogglePin].filter(Boolean).length;
  const pinLabel = t(pinned ? "v2.table.unpinFilter" : "v2.table.pinFilter");
  const bodyId = `filter-card-body-${columnKey}`;
  return (
    <div
      id={`filter-card-${columnKey}`}
      data-active={active ? "true" : "false"}
      className={className}
    >
      <div
        className={cn(
          "relative flex items-center rounded-md hover:bg-surface-hover",
          open && "bg-surface-hover",
        )}
      >
        <V2Button
          type="button"
          variant="ghost"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onOpenChange(!open)}
          className={cn(
            "min-w-0 flex-1 justify-start gap-3 rounded-md px-2 hover:bg-transparent",
            touch ? "h-11" : "h-10",
          )}
        >
          <V2Text
            as="span"
            variant="body-sm"
            weight={active ? "semibold" : "normal"}
            className="max-w-[55%] shrink-0 truncate text-left"
          >
            {title}
          </V2Text>
          <V2Text
            as="span"
            variant="body-sm"
            weight="semibold"
            title={summary}
            data-testid="filter-row-summary"
            className={cn(
              "min-w-0 flex-1 truncate text-right",
              (touch ? TOUCH_BUTTONS_PADDING : BUTTONS_PADDING)[buttonCount],
            )}
          >
            {summary}
          </V2Text>
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 shrink-0 text-muted-fg transition-transform",
              open && "rotate-90",
            )}
          />
        </V2Button>
        {buttonCount > 0 && (
          <div
            className={cn(
              "absolute flex items-center",
              touch ? "right-6" : "right-7",
            )}
          >
            {clearable && (
              <V2Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`${t("v2.table.removeFilter", "Gỡ bộ lọc")}: ${title}`}
                title={t("v2.table.removeFilter", "Gỡ bộ lọc")}
                onClick={onClear}
                className={cn(
                  "text-muted-fg hover:text-destructive",
                  touch ? "h-11 w-11" : "h-7 w-7",
                )}
              >
                <X className="h-3.5 w-3.5" />
              </V2Button>
            )}
            {action}
            {onTogglePin && (
              <V2Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-pressed={pinned}
                aria-label={`${pinLabel}: ${title}`}
                title={pinLabel}
                onClick={onTogglePin}
                className={cn(
                  pinned ? "text-primary" : "text-muted-fg",
                  touch ? "h-11 w-11" : "h-7 w-7",
                )}
              >
                {pinned ? (
                  <PinOff className="h-3.5 w-3.5" />
                ) : (
                  <Pin className="h-3.5 w-3.5" />
                )}
              </V2Button>
            )}
          </div>
        )}
      </div>
      {open && (
        <div id={bodyId} className="px-2 pb-3 pt-2">
          {children}
        </div>
      )}
    </div>
  );
};
