import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { flexRender } from "@tanstack/react-table";
import type { Header } from "@tanstack/react-table";
import { GripVertical } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { AppTooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import { V2ColumnHeaderFilter } from "@/v2/shared/components/molecules/v2-column-header-filter";
import { TableHead } from "@/v2/shared/ui";
import { cn } from "@/v2/shared/utils/cn";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { V2PopoverSide } from "@/v2/shared/types";
import { formatNumberOptionLabel } from "@/v2/shared/utils/v2TableFormat";
import type { V2HeaderFilters } from "../hooks/V2StandardTable.filter.hook";
import type { V2TableState } from "../hooks/V2StandardTable.state.hook";
import type { V2Column } from "../V2StandardTable.type";
import { linkedFilterKeys, linkedFilterProps } from "../utils/v2LinkedFilter";
import {
  useHeaderCellTooltip,
  useHeaderDragListeners,
} from "./V2StandardTable.header-cell.hook";

const UTILITY_COLUMN_IDS = new Set(["__expand", "__selection", "__index"]);

export interface V2TableHeaderCellProps<T> {
  header: Header<T, unknown>;
  column?: V2Column<T>;
  state: V2TableState;
  hasOptionsSource: boolean;
  filters: V2HeaderFilters;
  enableReordering?: boolean;
  onHideColumn?: () => void;
  /** Chỉ truyền cho cột `__selection` để header checkbox cập nhật khi chọn dòng mà không re-render các cột khác */
  selectionCheckState?: boolean | "indeterminate";
}

function V2TableHeaderCellInner<T>({
  header,
  column,
  state,
  hasOptionsSource,
  filters,
  enableReordering = false,
  onHideColumn,
}: V2TableHeaderCellProps<T>) {
  const { query } = state;
  const key = header.column.id;
  const spec = column?.filter;
  const isCompactUtility = key === "__expand" || key === "__selection";
  const canReorder =
    enableReordering &&
    !UTILITY_COLUMN_IDS.has(key) &&
    column?.enableReordering !== false;

  const sortable = useSortable({ id: key, disabled: !canReorder });
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = sortable;
  const dragListeners = useHeaderDragListeners(listeners);
  const [isFilterOpen, setIsFilterOpen] = React.useState(false);
  // Giữ nguyên role="columnheader" của <th> thay vì ghi đè bằng role="button" từ useSortable
  const sortableAttributes = { ...attributes, role: undefined };

  // Chặn click mở popup filter/sort ngay sau khi vừa kéo thả cột xong
  const justDraggedRef = React.useRef(false);
  React.useEffect(() => {
    if (isDragging) {
      justDraggedRef.current = true;
      return;
    }
    if (!justDraggedRef.current) return;
    const timer = window.setTimeout(() => (justDraggedRef.current = false), 0);
    return () => window.clearTimeout(timer);
  }, [isDragging]);

  const formatOptionLabel =
    spec?.formatOptionLabel ??
    (spec?.valueType === ColumnValueType.NUMBER
      ? formatNumberOptionLabel
      : undefined);

  const content =
    column && spec && hasOptionsSource ? (
      <V2ColumnHeaderFilter
        columnKey={key}
        label={column.label}
        valueType={spec.valueType}
        sort={state.getSort(key)}
        onSortChange={(direction) => state.setSort(key, direction)}
        selected={query.columnFilters[key] ?? []}
        onSelectedChange={(values) => state.setColumnFilter(key, values)}
        search={query.columnSearch[key] ?? ""}
        onSearchChange={(text) => state.setColumnSearch(key, text)}
        operator={query.columnOperators[key]}
        onOperatorChange={(filter) => state.setColumnOperator(key, filter)}
        dateRange={query.dateRanges[key]}
        onDateRangeChange={(range) => state.setDateRange(key, range)}
        onClear={() => state.clearColumn(key, ...linkedFilterKeys(column))}
        onHideColumn={onHideColumn}
        optionsState={filters.optionsFor(key)}
        onOpenChange={(open) => {
          setIsFilterOpen(open);
          filters.onOpenChange(key, open, query.columnSearch[key] ?? "");
        }}
        onOptionsSearchChange={filters.onOptionsSearchChange}
        formatOptionLabel={formatOptionLabel}
        quickPresets={spec.quickPresets}
        monthOnly={spec.monthOnly}
        {...linkedFilterProps(spec, query, state.setColumnFilter)}
        align={column.align}
      />
    ) : (
      <V2Text
        as="span"
        variant="body-sm"
        weight="semibold"
        className="block truncate"
      >
        {flexRender(header.column.columnDef.header, header.getContext())}
      </V2Text>
    );

  const hasCustomTooltip = Boolean(column?.tooltip);
  const headerTooltip = !isCompactUtility
    ? (column?.tooltip ?? column?.label)
    : undefined;
  const tooltip = useHeaderCellTooltip(hasCustomTooltip, isFilterOpen);

  const innerContent = canReorder ? (
    <div ref={tooltip.targetRef} className="flex min-w-0 items-center gap-0.5">
      <GripVertical
        aria-hidden
        className="h-3 w-3 shrink-0 text-muted-fg/50 opacity-0 transition-opacity group-hover/th:opacity-100"
      />
      <div className="min-w-0 flex-1">{content}</div>
    </div>
  ) : (
    <div ref={tooltip.targetRef} className="min-w-0">
      {content}
    </div>
  );

  const dragStyle: React.CSSProperties = {
    width: header.getSize(),
    transform: transform
      ? CSS.Translate.toString({ ...transform, y: 0 })
      : undefined,
    transition,
  };

  return (
    <TableHead
      ref={canReorder ? setNodeRef : undefined}
      data-column={key}
      data-dragging={isDragging ? "true" : undefined}
      style={dragStyle}
      onClickCapture={(event) => {
        if (!justDraggedRef.current) return;
        event.stopPropagation();
        event.preventDefault();
        justDraggedRef.current = false;
      }}
      {...(canReorder ? sortableAttributes : {})}
      {...(canReorder ? dragListeners : {})}
      className={cn(
        "group/th sticky top-0 z-20 h-auto border-r border-border bg-transparent py-1 text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-fg",
        isCompactUtility ? "px-1 text-center" : "truncate px-2",
        canReorder && "cursor-grab touch-none active:cursor-grabbing",
        isDragging && "z-30 bg-surface/95 opacity-90 shadow-md",
        column?.headerClassName,
      )}
    >
      {headerTooltip && !isDragging ? (
        <AppTooltip
          content={headerTooltip}
          side={V2PopoverSide.TOP}
          open={tooltip.open}
          onOpenChange={tooltip.onOpenChange}
        >
          {innerContent}
        </AppTooltip>
      ) : (
        innerContent
      )}
      {header.column.getCanResize() && (
        <div
          role="separator"
          aria-orientation="vertical"
          onPointerDown={(event) => event.stopPropagation()}
          onMouseDown={header.getResizeHandler()}
          onTouchStart={header.getResizeHandler()}
          className={cn(
            "absolute right-0 top-0 h-full w-1 cursor-col-resize touch-none select-none hover:bg-primary/40",
            header.column.getIsResizing() && "bg-primary",
          )}
        />
      )}
    </TableHead>
  );
}

function areHeaderCellPropsEqual<T>(
  prev: V2TableHeaderCellProps<T>,
  next: V2TableHeaderCellProps<T>,
): boolean {
  return (
    prev.header.id === next.header.id &&
    prev.header.column.id === next.header.column.id &&
    prev.header.getSize() === next.header.getSize() &&
    prev.header.column.getIsResizing() === next.header.column.getIsResizing() &&
    prev.column === next.column &&
    prev.state.query === next.state.query &&
    prev.hasOptionsSource === next.hasOptionsSource &&
    prev.filters === next.filters &&
    prev.enableReordering === next.enableReordering &&
    Boolean(prev.onHideColumn) === Boolean(next.onHideColumn) &&
    prev.selectionCheckState === next.selectionCheckState
  );
}

export const V2TableHeaderCell = React.memo(
  V2TableHeaderCellInner,
  areHeaderCellPropsEqual,
) as typeof V2TableHeaderCellInner;
