import * as React from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { V2KanbanCardWrapper } from "./V2KanbanCardWrapper";
import type { V2KanbanLaneProps } from "./V2KanbanBoard.type";

function V2KanbanLaneInner<T = any>({
  lane,
  getItemId,
  renderCard,
  isDragDisabled = false,
  isItemDragDisabled,
  emptyMessage,
}: V2KanbanLaneProps<T>) {
  const { t } = useV2Translation();
  const { setNodeRef, isOver } = useDroppable({
    id: lane.id,
    disabled: lane.isDropDisabled,
  });

  const itemIds = React.useMemo(
    () => lane.items.map((item) => getItemId(item)),
    [lane.items, getItemId],
  );

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col flex-shrink-0 w-80 h-full max-h-full min-h-0 rounded-2xl border transition-colors duration-200",
        "bg-kanban-lane border-kanban-lane-border shadow-xs",
        isOver &&
          !lane.isDropDisabled &&
          "bg-kanban-over border-kanban-over-border ring-2 ring-kanban-over-ring",
      )}
    >
      {/* ── Lane Header ── */}
      <div
        className={cn(
          "flex items-center justify-between px-3.5 py-2.5 border-b border-kanban-lane-border rounded-t-2xl bg-kanban-card",
          lane.headerClassName,
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          {(lane.accentClassName || lane.accentColor) && (
            <span
              className={cn(
                "w-2.5 h-2.5 rounded-full shrink-0",
                lane.accentClassName,
              )}
              style={
                !lane.accentClassName && lane.accentColor
                  ? { backgroundColor: lane.accentColor }
                  : undefined
              }
            />
          )}
          {lane.icon && (
            <span className="shrink-0 text-muted-fg">{lane.icon}</span>
          )}
          <V2Text
            variant="section-title"
            className="text-xs font-bold text-foreground truncate"
          >
            {lane.title}
          </V2Text>
          {lane.badgeCount !== undefined && (
            <V2Badge
              variant="outline"
              className="text-[10px] h-5 px-1.5 font-bold font-mono bg-surface border-border"
            >
              {lane.badgeCount}
            </V2Badge>
          )}
        </div>

        {lane.subtotalLabel && (
          <V2Text
            variant="caption"
            className="text-[11px] font-mono font-semibold text-muted-fg tabular-nums shrink-0"
          >
            {lane.subtotalLabel}
          </V2Text>
        )}
      </div>

      {/* ── Lane Body (Scrollable List) ── */}
      <div className="flex-1 overflow-y-auto min-h-0 p-2.5 space-y-2.5 scrollbar-thin">
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          {lane.items.map((item) => {
            const id = getItemId(item);
            return (
              <V2KanbanCardWrapper
                key={id}
                id={id}
                isDragDisabled={
                  isDragDisabled || Boolean(isItemDragDisabled?.(item))
                }
              >
                {renderCard(item, lane.id, false)}
              </V2KanbanCardWrapper>
            );
          })}
        </SortableContext>

        {lane.items.length === 0 && (
          <V2EmptyState
            title={emptyMessage ?? t("v2.kanban.emptyLane", "Chưa có mục nào")}
            className="rounded-xl border border-dashed border-border"
          />
        )}
      </div>
    </div>
  );
}

export const V2KanbanLane = React.memo(
  V2KanbanLaneInner,
) as typeof V2KanbanLaneInner;
