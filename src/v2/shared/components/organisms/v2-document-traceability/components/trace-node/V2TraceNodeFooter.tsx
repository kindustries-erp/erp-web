import React from "react";
import { ChevronLeft, ChevronRight, GitBranch } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { TranslateFn } from "../../types/traceability.flow.type";
import { V2TraceTooltip } from "./traceNode.helper";

export interface V2TraceNodeFooterProps {
  nodeId: string;
  status?: string | null;
  isExpanded: boolean;
  collapsedChildrenCount?: number;
  collapsedGroupId?: string;
  onToggleExpand?: (nodeId: string) => void;
  onExpandGroup?: (groupId: string) => void;
  t: TranslateFn;
}

/** Chân thẻ chứng từ: tóm tắt nhánh thu gọn (nếu có) và nút mở rộng/thu gọn chi tiết */
export const V2TraceNodeFooter = React.memo(function V2TraceNodeFooter({
  nodeId,
  status,
  isExpanded,
  collapsedChildrenCount,
  collapsedGroupId,
  onToggleExpand,
  onExpandGroup,
  t,
}: V2TraceNodeFooterProps) {
  const stopEvent = (event: React.SyntheticEvent) => event.stopPropagation();

  const handleToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    onToggleExpand?.(nodeId);
  };

  const handleExpandBranch = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (collapsedGroupId) onExpandGroup?.(collapsedGroupId);
  };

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
      <div className="flex min-w-0 items-center gap-1.5">
        {collapsedChildrenCount &&
        collapsedChildrenCount > 0 &&
        collapsedGroupId ? (
          <V2TraceTooltip content={t("v2.traceability.node.expandBranch")}>
            <V2Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleExpandBranch}
              onPointerDown={stopEvent}
              onMouseDown={stopEvent}
              aria-label={t("v2.traceability.node.expandBranch")}
              className="nodrag nopan h-6 gap-1 rounded-md border-[color-mix(in_srgb,var(--primary)_35%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] px-2 text-[11px] font-medium text-foreground hover:bg-[color-mix(in_srgb,var(--primary)_18%,transparent)]"
            >
              <GitBranch className="h-3 w-3 text-primary" />
              <V2Text as="span">
                {t("v2.traceability.node.branchSummary", {
                  count: collapsedChildrenCount,
                })}
              </V2Text>
            </V2Button>
          </V2TraceTooltip>
        ) : status ? (
          <V2Text
            as="span"
            className="truncate text-[11px] font-medium text-muted-fg"
          >
            {status}
          </V2Text>
        ) : (
          <V2Text as="span" className="text-[11px] text-muted-fg">
            —
          </V2Text>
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
        className="nodrag nopan h-6 gap-1 rounded-md px-2 text-xs font-medium text-muted-fg hover:bg-surface-hover hover:text-foreground"
      >
        <V2Text as="span">{expandLabel}</V2Text>
        {isExpanded ? (
          <ChevronLeft className="h-3.5 w-3.5" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" />
        )}
      </V2Button>
    </div>
  );
});
