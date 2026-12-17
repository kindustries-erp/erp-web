import React from "react";
import type { NodeProps } from "@xyflow/react";
import { ChevronDown, ChevronUp, GitBranch } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceBranchGroupFlowNode } from "../../types/traceability.flow.type";
import { V2TraceTooltip } from "../trace-node/traceNode.helper";
import { getBranchGroupTheme } from "./traceBranchGroup.style";

/** Khung nhóm phân cấp bọc node cha và các chứng từ liên kết nhánh của nó */
export const V2TraceBranchGroup = React.memo(
  function V2TraceBranchGroup({ data }: NodeProps<TraceBranchGroupFlowNode>) {
    const { t } = useV2Translation();
    const {
      groupId,
      anchorDocNo,
      anchorDocType,
      nestLevel = 0,
      childCount,
      collapsed,
      onToggleCollapse,
    } = data;

    const theme = getBranchGroupTheme(nestLevel, anchorDocType);
    const stopEvent = (event: React.SyntheticEvent) => event.stopPropagation();

    const handleToggle = (event: React.MouseEvent) => {
      event.stopPropagation();
      onToggleCollapse(groupId);
    };

    const actionLabel = collapsed
      ? t("v2.traceability.group.expand")
      : t("v2.traceability.group.collapse");
    const levelLabel =
      nestLevel === 0
        ? null
        : nestLevel === 1
          ? t("v2.traceability.group.subBranchBadge")
          : t("v2.traceability.group.levelBadge", { level: nestLevel });

    return (
      <div
        data-testid={`v2-trace-branch-group-${groupId}`}
        data-nest-level={nestLevel}
        className={cn(
          "pointer-events-none relative h-full w-full transition-colors duration-200",
          theme.containerCls,
        )}
      >
        <div
          className={cn(
            "pointer-events-auto flex items-center justify-between gap-2",
            theme.headerBarCls,
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5">
            <GitBranch className={cn("h-3 w-3 shrink-0", theme.iconCls)} />
            {levelLabel && (
              <V2Badge
                variant="outline"
                className={cn(
                  "shrink-0 rounded-full px-1.5 py-0 font-mono text-[10px] font-semibold",
                  theme.levelBadgeCls,
                )}
              >
                {levelLabel}
              </V2Badge>
            )}
            <V2Text
              as="span"
              className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-fg"
            >
              {t("v2.traceability.group.branchTitle", { docNo: anchorDocNo })}
            </V2Text>
            <V2Text
              as="span"
              className="shrink-0 whitespace-nowrap rounded-full border border-border bg-[color-mix(in_srgb,var(--muted)_65%,transparent)] px-2 py-0.5 font-mono text-[10px] font-medium text-muted-fg"
            >
              {t("v2.traceability.group.itemsCount", { count: childCount })}
            </V2Text>
          </div>

          <V2TraceTooltip content={actionLabel}>
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              data-testid={`v2-trace-branch-group-toggle-${groupId}`}
              aria-label={actionLabel}
              onClick={handleToggle}
              onPointerDown={stopEvent}
              onMouseDown={stopEvent}
              className="nodrag nopan h-6 shrink-0 gap-1 whitespace-nowrap rounded-md px-2 text-[11px] font-medium text-muted-fg hover:bg-surface-hover hover:text-foreground"
            >
              <V2Text as="span">{actionLabel}</V2Text>
              {collapsed ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </V2Button>
          </V2TraceTooltip>
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.data.groupId === next.data.groupId &&
    prev.data.anchorDocNo === next.data.anchorDocNo &&
    prev.data.anchorDocType === next.data.anchorDocType &&
    prev.data.nestLevel === next.data.nestLevel &&
    prev.data.childCount === next.data.childCount &&
    prev.data.collapsed === next.data.collapsed,
);
