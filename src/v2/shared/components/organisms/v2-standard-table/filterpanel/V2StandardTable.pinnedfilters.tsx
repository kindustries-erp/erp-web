import * as React from "react";
import {
  ChevronDown,
  V2Button,
  V2Icon,
  V2Text,
  X,
} from "@/v2/shared/components/atoms";
import { V2ColumnHeaderFilterPanel } from "@/v2/shared/components/molecules/v2-column-header-filter/V2ColumnHeaderFilter.panel";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { Popover, PopoverContent, PopoverTrigger } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import { buildActiveFilterChips } from "../utils/v2ActiveFilterChips";
import {
  buildColumnPanelProps,
  type V2ColumnFilterState,
} from "./V2StandardTable.columnpanel";
import type { V2FilterColumn } from "./V2StandardTable.filtercards";
import { V2TablePinnedSearch } from "./V2StandardTable.pinnedsearch";
import { useV2FilterValueLabels } from "./V2StandardTable.valuelabels.hook";

interface PinnedFilterProps {
  column: V2FilterColumn;
  /** Tóm tắt điều kiện đang áp dụng; bỏ trống = không lọc */
  summary?: string;
  state: V2ColumnFilterState;
  filters: V2HeaderFilters;
}

const PinnedFilter: React.FC<PinnedFilterProps> = ({
  column,
  summary,
  state,
  filters,
}) => {
  const { t } = useV2Translation();
  const [open, setOpen] = React.useState(false);
  const spec = column.filter;
  if (!spec) return null;
  const { key, label } = column;
  const active = Boolean(summary);
  const panelProps = buildColumnPanelProps(column, spec, state, filters);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    filters.onOpenChange(key, next, state.query.columnSearch[key] ?? "");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <div
        data-testid={`pinned-filter-${key}`}
        data-active={active}
        className={cn(
          "inline-flex h-8 max-w-72 shrink-0 items-stretch overflow-hidden rounded-lg border",
          active
            ? "border-primary/40 bg-primary/5"
            : "border-border bg-surface",
        )}
      >
        <PopoverTrigger asChild>
          <V2Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-full min-w-0 gap-1 rounded-none px-2.5 text-xs"
          >
            <V2Text as="span" variant="caption" className="shrink-0">
              {label}:
            </V2Text>
            <V2Text
              as="span"
              variant="caption"
              weight="medium"
              truncate
              className={active ? "text-foreground" : undefined}
            >
              {summary ?? t("v2.table.pinnedFilterAll")}
            </V2Text>
            <V2Icon icon={ChevronDown} size={14} className="text-muted-fg" />
          </V2Button>
        </PopoverTrigger>
        {active && (
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`${t("v2.table.removeFilter")}: ${label}`}
            onClick={panelProps.onClear}
            className="h-full w-7 rounded-none text-muted-fg hover:bg-destructive/10 hover:text-destructive"
          >
            <V2Icon icon={X} size={12} />
          </V2Button>
        )}
      </div>
      <PopoverContent
        align="start"
        sideOffset={8}
        className={cn(
          "z-[440] rounded-xl border-border/70 p-0",
          spec.valueType === ColumnValueType.DATE ? "w-72" : "w-64",
        )}
      >
        <V2ColumnHeaderFilterPanel
          {...panelProps}
          isActive={active}
          onClose={() => handleOpenChange(false)}
        />
      </PopoverContent>
    </Popover>
  );
};

export interface V2TablePinnedFiltersProps {
  columns: V2FilterColumn[];
  state: V2ColumnFilterState & Pick<V2TableState, "setSearch">;
  filters: V2HeaderFilters;
  /** Nội dung sẵn có của hàng (`toolbarExtra`), đứng trước các bộ lọc ghim */
  lead?: React.ReactNode;
}

/** Hàng bộ lọc ghim cạnh `toolbarExtra`; màn hình nhỏ thì cuộn ngang thay vì xuống dòng. */
export const V2TablePinnedFilters: React.FC<V2TablePinnedFiltersProps> = ({
  columns,
  state,
  filters,
  lead,
}) => {
  const { t } = useV2Translation();
  const labelOf = useV2FilterValueLabels(columns, state.query, filters);
  const summaries = new Map(
    buildActiveFilterChips(state.query, columns, t, labelOf, {
      monthLabel: true,
    }).map((chip) => [chip.columnKey, chip.summary]),
  );
  const keyword = state.query.search?.trim();
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2 max-sm:overflow-x-auto sm:flex-wrap">
      {/* Bọc lại để nội dung sẵn có không chiếm hết hàng, đẩy bộ lọc xuống dòng dưới */}
      {lead && <div className="shrink-0">{lead}</div>}
      {keyword && (
        <V2TablePinnedSearch
          value={keyword}
          onClear={() => state.setSearch("")}
        />
      )}
      {columns.map((column) => (
        <PinnedFilter
          key={column.key}
          column={column}
          summary={summaries.get(column.key)}
          state={state}
          filters={filters}
        />
      ))}
    </div>
  );
};
