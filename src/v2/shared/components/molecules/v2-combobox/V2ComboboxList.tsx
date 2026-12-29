import * as React from "react";
import { Check } from "lucide-react";
import {
  V2Divider,
  V2Icon,
  V2Spinner,
  V2Text,
  V2Tooltip,
} from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import type { V2ComboboxOption } from "./V2Combobox.type";

export interface V2ComboboxListProps {
  options: V2ComboboxOption[];
  value: string | null;
  activeIndex: number;
  loading?: boolean;
  isMobile?: boolean;
  emptyLabel: string;
  loadingText: string;
  onSelect: (option: V2ComboboxOption) => void;
  onHoverIndex: (index: number) => void;
  onScroll?: (e: React.UIEvent<HTMLUListElement>) => void;
}

export const V2ComboboxList: React.FC<V2ComboboxListProps> = ({
  options,
  value,
  activeIndex,
  loading = false,
  isMobile = false,
  emptyLabel,
  loadingText,
  onSelect,
  onHoverIndex,
  onScroll,
}) => (
  <ul
    role="listbox"
    aria-busy={loading}
    onScroll={onScroll}
    className={cn(
      "overflow-y-auto",
      isMobile ? "max-h-[55dvh] space-y-1" : "max-h-60",
    )}
  >
    {loading && (
      <li className="flex items-center justify-center gap-2 px-2 py-3 text-sm">
        <V2Spinner size="sm" />
        <V2Text color="muted" className="text-sm">
          {loadingText}
        </V2Text>
      </li>
    )}
    {!loading && options.length === 0 && (
      <li className="px-2 py-3 text-center text-sm">
        <V2Text color="muted" className="text-sm">
          {emptyLabel}
        </V2Text>
      </li>
    )}
    {options.map((option, index) => {
      const isSelected = option.value === value;
      const prevGroup = index > 0 ? options[index - 1]?.group : undefined;
      const showGroupHeader = Boolean(
        option.group && option.group !== prevGroup,
      );
      const row = (
        <li
          key={option.value}
          role="option"
          aria-selected={isSelected}
          aria-disabled={option.disabled}
          onMouseEnter={() => onHoverIndex(index)}
          onClick={() => onSelect(option)}
          className={cn(
            "flex cursor-pointer items-center gap-2.5 rounded-md",
            isMobile
              ? "min-h-[44px] rounded-xl px-3 py-2.5 text-base"
              : "px-2 py-1.5 text-sm",
            index === activeIndex && "bg-accent",
            isMobile && isSelected && "bg-primary/10 text-primary font-medium",
            option.disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <V2Icon
            icon={Check}
            size={16}
            className={cn("shrink-0", isSelected ? "opacity-100" : "opacity-0")}
          />
          {option.icon && (
            <div className="shrink-0 flex items-center justify-center">
              {typeof option.icon === "function" ? (
                <V2Icon icon={option.icon as any} size={16} />
              ) : (
                option.icon
              )}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <V2Text
                as="span"
                variant={isMobile ? "body" : "body-sm"}
                truncate={!isMobile}
                className={cn(
                  "block min-w-0",
                  isMobile && "whitespace-normal leading-snug",
                  isMobile && isSelected && "text-primary font-medium",
                )}
              >
                {option.label}
              </V2Text>
              {option.badge}
            </div>
            {option.description && (
              <V2Text
                color="muted"
                variant="body-sm"
                className={cn(
                  "block leading-tight",
                  isMobile ? "whitespace-normal mt-0.5" : "truncate",
                )}
              >
                {option.description}
              </V2Text>
            )}
            {option.detail && (
              <V2Text
                color="muted"
                variant="caption"
                className="block whitespace-normal break-words leading-snug mt-0.5"
              >
                {option.detail}
              </V2Text>
            )}
            {isMobile && option.tooltip && (
              <div className="mt-0.5 whitespace-normal text-xs leading-snug text-muted-foreground">
                {option.tooltip}
              </div>
            )}
          </div>
        </li>
      );
      const itemNode = !option.tooltip ? (
        row
      ) : (
        <V2Tooltip
          key={option.value}
          content={option.tooltip}
          side="right"
          align="start"
          asChild
        >
          {row}
        </V2Tooltip>
      );

      if (!showGroupHeader) return itemNode;

      return (
        <React.Fragment key={`group-${option.value}`}>
          {index > 0 && (
            <li role="presentation" className="px-1">
              <V2Divider orientation="horizontal" className="my-1 opacity-50" />
            </li>
          )}
          <li
            role="presentation"
            className="px-2 pt-1.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-fg select-none"
          >
            {option.group}
          </li>
          {itemNode}
        </React.Fragment>
      );
    })}
  </ul>
);
V2ComboboxList.displayName = "V2ComboboxList";
