import * as React from "react";
import {
  ListFilter,
  V2Button,
  V2Icon,
  V2Text,
  V2Tooltip,
  X,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/v2/shared/ui";
import {
  ColumnValueType,
  TableColumnAlign,
  TableSortState,
} from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2ColumnHeaderFilterPanel } from "./V2ColumnHeaderFilter.panel";
import { getSortMeta } from "./V2ColumnHeaderFilter.sort";
import type { V2ColumnHeaderFilterProps } from "./V2ColumnHeaderFilter.type";

const ALIGN_CLASS: Record<TableColumnAlign, string> = {
  [TableColumnAlign.LEFT]: "justify-start",
  [TableColumnAlign.CENTER]: "justify-center",
  [TableColumnAlign.RIGHT]: "justify-end",
};

const GLASS_STYLE: React.CSSProperties = {
  backdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
  WebkitBackdropFilter: "blur(var(--glass-blur, 8px)) saturate(180%)",
};

export const V2ColumnHeaderFilter: React.FC<V2ColumnHeaderFilterProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const { label, sort, selected, search, operator, dateRange } = props;
  const [open, setOpen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);
  const align = props.align ?? TableColumnAlign.LEFT;
  const isDate = props.valueType === ColumnValueType.DATE;
  const isFilterActive =
    selected.length > 0 ||
    search.trim() !== "" ||
    Boolean(operator) ||
    Boolean(dateRange?.from || dateRange?.to) ||
    Boolean(props.linkedSelected?.length);
  const isSortActive = sort !== TableSortState.NONE;
  const sortMeta = getSortMeta(props.valueType);
  const sortIcon =
    sort === TableSortState.ASC ? sortMeta.ascIcon : sortMeta.descIcon;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    props.onOpenChange?.(next);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div className="flex w-full min-w-0 items-center gap-0.5">
        <PopoverTrigger asChild>
          <V2Button
            variant="ghost"
            data-active={isFilterActive}
            aria-label={t("v2.table.filterColumn", { label })}
            className={cn(
              "group h-auto min-w-0 flex-1 gap-1 rounded-none p-0 text-[length:inherit] font-[inherit] uppercase tracking-[inherit] text-inherit hover:bg-transparent hover:text-foreground",
              ALIGN_CLASS[align],
              props.className,
            )}
          >
            <V2Text
              as="span"
              variant="body-sm"
              truncate
              className="font-[inherit] uppercase tracking-[inherit]"
            >
              {label}
            </V2Text>
            {!isFilterActive && !isSortActive && (
              <span
                className={cn(
                  "relative flex h-5 min-w-[20px] shrink-0 items-center justify-center gap-0.5 rounded-md px-0.5 text-muted-fg/30 opacity-0 transition-colors group-hover:opacity-100",
                  align === TableColumnAlign.LEFT && "ml-auto",
                  open && "bg-muted opacity-100",
                )}
              >
                <V2Icon icon={ListFilter} size={14} />
              </span>
            )}
          </V2Button>
        </PopoverTrigger>
        {isSortActive && (
          <V2Tooltip
            content={t("v2.table.clearSort", "Bỏ sắp xếp")}
            side={V2PopoverSide.TOP}
          >
            <V2Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={t("v2.table.clearColumnSort", {
                label,
                defaultValue: `Bỏ sắp xếp cột ${label}`,
              })}
              onClick={(event) => {
                event.stopPropagation();
                props.onSortChange(TableSortState.NONE);
              }}
              className="group/clear-sort relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md p-0 text-primary transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <span className="inline-flex items-center justify-center transition-all duration-150 group-hover/clear-sort:scale-75 group-hover/clear-sort:opacity-0">
                <V2Icon icon={sortIcon} size={14} />
              </span>
              <span className="absolute inset-0 inline-flex scale-75 items-center justify-center opacity-0 transition-all duration-150 group-hover/clear-sort:scale-100 group-hover/clear-sort:opacity-100">
                <V2Icon icon={X} size={14} />
              </span>
            </V2Button>
          </V2Tooltip>
        )}
        {isFilterActive && (
          <V2Tooltip
            content={t("v2.table.clearFilter", "Xóa bộ lọc")}
            side={V2PopoverSide.TOP}
          >
            <V2Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={t("v2.table.clearColumnFilter", {
                label,
                defaultValue: `Xóa lọc cột ${label}`,
              })}
              onClick={(event) => {
                event.stopPropagation();
                props.onClear();
              }}
              className="group/clear relative flex h-5 w-5 shrink-0 items-center justify-center rounded-md p-0 text-primary transition-colors hover:bg-destructive/10 hover:text-destructive"
            >
              <span className="inline-flex items-center justify-center transition-all duration-150 group-hover/clear:scale-75 group-hover/clear:opacity-0">
                <V2Icon icon={ListFilter} size={14} />
              </span>
              <span className="absolute inset-0 inline-flex scale-75 items-center justify-center opacity-0 transition-all duration-150 group-hover/clear:scale-100 group-hover/clear:opacity-100">
                <V2Icon icon={X} size={14} />
              </span>
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5 transition-opacity duration-150 group-hover/clear:opacity-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
              </span>
            </V2Button>
          </V2Tooltip>
        )}
      </div>
      <PopoverContent
        align={align === TableColumnAlign.RIGHT ? "end" : "start"}
        sideOffset={8}
        style={GLASS_STYLE}
        onOpenAutoFocus={(event) => {
          if (!isDate) {
            event.preventDefault();
            searchInputRef.current?.focus();
          }
        }}
        className={cn(
          "z-[440] rounded-xl border-border/70 p-0",
          isDate ? "w-72" : "w-64",
        )}
      >
        <V2ColumnHeaderFilterPanel
          {...props}
          isActive={isFilterActive}
          searchInputRef={searchInputRef}
          onClose={() => handleOpenChange(false)}
        />
      </PopoverContent>
    </Popover>
  );
};
