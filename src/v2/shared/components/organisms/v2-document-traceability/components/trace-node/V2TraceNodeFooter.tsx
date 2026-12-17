import React from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GitBranch,
} from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";
import type { TranslateFn } from "../../types/traceability.flow.type";
import { V2TraceTooltip } from "./traceNode.helper";

export interface V2TraceNodeFooterProps {
  nodeId: string;
  status?: string | null;
  isExpanded: boolean;
  direction?: TraceabilityLayoutDirection;
  collapsedChildrenCount?: number;
  collapsedGroupId?: string;
  branchGroupId?: string;
  branchLinksCount?: number;
  isBranchCollapsed?: boolean;
  onToggleExpand?: (nodeId: string) => void;
  onExpandGroup?: (groupId: string) => void;
  t: TranslateFn;
}

/** Chân thẻ chứng từ: nút mở/thu gọn nhánh liên kết (nếu có), trạng thái và nút mở chi tiết */
export const V2TraceNodeFooter = React.memo(function V2TraceNodeFooter({
  nodeId,
  status,
  isExpanded,
  direction = TraceabilityLayoutDirection.HORIZONTAL,
  collapsedChildrenCount,
  collapsedGroupId,
  branchGroupId,
  branchLinksCount,
  isBranchCollapsed,
  onToggleExpand,
  onExpandGroup,
  t,
}: V2TraceNodeFooterProps) {
  const stopEvent = (event: React.SyntheticEvent) => event.stopPropagation();

  const handleToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    onToggleExpand?.(nodeId);
  };

  const resolvedGroupId = branchGroupId ?? collapsedGroupId;
  const resolvedCount = branchLinksCount ?? collapsedChildrenCount ?? 0;
  const resolvedCollapsed =
    isBranchCollapsed ??
    Boolean(collapsedChildrenCount && collapsedChildrenCount > 0);
  const hasBranch = resolvedCount > 0 && Boolean(resolvedGroupId);

  const handleToggleBranch = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (resolvedGroupId) onExpandGroup?.(resolvedGroupId);
  };

  const branchTooltip = resolvedCollapsed
    ? t("v2.traceability.node.expandBranch")
    : t("v2.traceability.node.collapseBranch");
  const branchLabel = resolvedCollapsed
    ? t("v2.traceability.node.branchSummary", { count: resolvedCount })
    : t("v2.traceability.node.branchCount", { count: resolvedCount });

  const expandLabel = isExpanded
    ? t("v2.traceability.node.collapseDetail")
    : t("v2.traceability.node.expandDetail");
  const expandAria = isExpanded
    ? t("v2.traceability.node.collapseDetailAria")
    : t("v2.traceability.node.expandDetailAria");

  return (
    <div
      data-testid="v2-trace-node-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border px-3 py-1.5",
        "bg-[color-mix(in_srgb,var(--muted)_45%,var(--surface))]",
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {hasBranch && (
          <V2TraceTooltip content={branchTooltip}>
            <V2Button
              type="button"
              variant="outline"
              size="xs"
              data-testid="v2-trace-node-branch-btn"
              onClick={handleToggleBranch}
              onPointerDown={stopEvent}
              onMouseDown={stopEvent}
              aria-expanded={!resolvedCollapsed}
              aria-label={branchTooltip}
              className={cn(
                "nodrag nopan h-6 shrink-0 gap-1 rounded-md px-2 text-[11px] font-medium text-foreground",
                resolvedCollapsed
                  ? "border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]"
                  : "border-[color-mix(in_srgb,var(--primary)_50%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_16%,transparent)] hover:bg-[color-mix(in_srgb,var(--primary)_22%,transparent)]",
              )}
            >
              <GitBranch className="h-3 w-3 text-primary" />
              <V2Text as="span">{branchLabel}</V2Text>
              {!resolvedCollapsed && (
                <ChevronUp className="h-3 w-3 text-muted-fg" />
              )}
            </V2Button>
          </V2TraceTooltip>
        )}

        {status ? (
          <V2TraceTooltip content={status}>
            <V2Text
              as="span"
              className="min-w-0 truncate text-[11px] font-medium text-muted-fg"
            >
              {status}
            </V2Text>
          </V2TraceTooltip>
        ) : (
          !hasBranch && (
            <V2Text as="span" className="text-[11px] text-muted-fg">
              —
            </V2Text>
          )
        )}
      </div>

      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        data-testid="v2-trace-node-expand-btn"
        aria-expanded={isExpanded}
        aria-label={expandAria}
        onClick={handleToggle}
        onPointerDown={stopEvent}
        onMouseDown={stopEvent}
        className="nodrag nopan h-6 shrink-0 gap-1 rounded-md px-2 text-xs font-medium text-muted-fg hover:bg-surface-hover hover:text-foreground"
      >
        <V2Text as="span">{expandLabel}</V2Text>
        {direction === TraceabilityLayoutDirection.VERTICAL ? (
          isExpanded ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )
        ) : isExpanded ? (
          <ChevronLeft className="h-3.5 w-3.5" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" />
        )}
      </V2Button>
    </div>
  );
});
