import React, { useEffect, useState } from "react";
import type { NodeProps } from "@xyflow/react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceDocFlowNode } from "../../types/traceability.flow.type";
import {
  getTraceabilityVisualMeta,
  isManualSettlementNode,
} from "../../utils/traceability.visual";
import { copyText } from "../../utils/traceability.copy";
import { canUnlinkTraceNode } from "../../utils/traceability.access";
import { getStageForDocType } from "../../utils/traceability.helper";
import { V2TraceNodeHandles } from "./V2TraceNodeHandles";
import { V2TraceNodeHeader } from "./V2TraceNodeHeader";
import {
  V2TraceNodeCategoryHeader,
  getStageTheme,
} from "./V2TraceNodeCategoryHeader";
import { V2TraceNodeBody } from "./V2TraceNodeBody";
import { V2TraceNodeFooter } from "./V2TraceNodeFooter";
import { V2TraceNodeDetailWing } from "./V2TraceNodeDetailWing";
import { getTraceNodeCardClassName } from "./traceNode.helper";

const COPIED_MS = 1500;

/** Thẻ một chứng từ 3 phần (Header, Body, Footer) có nút mở rộng chi tiết & 4 cổng nối */
export const V2TraceNode = React.memo(
  function V2TraceNode({
    data,
    selected,
    dragging,
  }: NodeProps<TraceDocFlowNode>) {
    const { t } = useV2Translation();
    const {
      node,
      allowEdit,
      actions,
      isExpanded = false,
      handleRole = "middle",
      direction = "horizontal",
      collapsedChildrenCount,
      collapsedGroupId,
      onToggleExpand,
      onExpandGroup,
    } = data;
    const meta = getTraceabilityVisualMeta(node);
    const isJournal = node.docType === "JOURNAL_ENTRY";
    const isManual = isManualSettlementNode(node);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
      if (!copied) return;
      const timer = setTimeout(() => setCopied(false), COPIED_MS);
      return () => clearTimeout(timer);
    }, [copied]);

    const canOpen =
      !node.restricted &&
      node.hasPermission !== false &&
      !isJournal &&
      (!isManual || allowEdit);
    const canUnlink =
      canUnlinkTraceNode(node, allowEdit) && Boolean(actions.onUnlinkNode);

    const handleOpen = (event: React.MouseEvent) => {
      event.stopPropagation();
      if (!canOpen) return;
      if (isManual) actions.onEditManualSettlement?.(node);
      else actions.onOpenDocument?.(node);
    };

    const handleCopy = async (event: React.MouseEvent) => {
      event.stopPropagation();
      event.preventDefault();
      if (await copyText(node.docNo)) setCopied(true);
    };

    const handleUnlink = (event: React.MouseEvent) => {
      event.stopPropagation();
      actions.onUnlinkNode?.(node);
    };

    const stage = getStageForDocType(node.docType);
    const stageTheme = getStageTheme(stage.key);
    const showWing = Boolean(isExpanded && !node.restricted);
    const widthCls = !showWing
      ? "w-[300px]"
      : node.docType === "GARAGE_CASE"
        ? "w-[660px]"
        : "w-[640px]";

    return (
      <div
        onDoubleClick={handleOpen}
        data-expanded={isExpanded ? "true" : "false"}
        data-selected={selected ? "true" : "false"}
        className={cn(
          "group relative z-10 cursor-pointer transition-[width] duration-200",
          widthCls,
          node.restricted && "cursor-default",
        )}
      >
        <V2TraceNodeHandles role={handleRole} direction={direction} />

        <div
          data-testid="v2-trace-node-card"
          className={getTraceNodeCardClassName({
            selected,
            isCurrent: Boolean(node.isCurrent),
            dragging,
            restricted: Boolean(node.restricted),
          })}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-10 transition-[width] duration-200",
              selected ? "w-[5px]" : "w-[3px]",
              stageTheme.accentStripCls,
            )}
          />

          <div className="flex w-[300px] shrink-0 flex-col">
            <V2TraceNodeCategoryHeader docType={node.docType} />
            <V2TraceNodeHeader
              meta={meta}
              docNo={node.docNo}
              copied={copied}
              isCurrent={Boolean(node.isCurrent)}
              restricted={Boolean(node.restricted)}
              requiredResource={node.requiredResource}
              canUnlink={canUnlink}
              canOpen={canOpen}
              isManual={isManual}
              statusLabel={
                meta.statusLabelKey ? t(meta.statusLabelKey) : undefined
              }
              onCopy={handleCopy}
              onUnlink={handleUnlink}
              onOpen={handleOpen}
              t={t}
            />

            <V2TraceNodeBody node={node} meta={meta} t={t} />

            <V2TraceNodeFooter
              nodeId={node.id}
              status={node.status}
              isExpanded={isExpanded}
              collapsedChildrenCount={collapsedChildrenCount}
              collapsedGroupId={collapsedGroupId}
              branchGroupId={data.branchGroupId}
              branchLinksCount={data.branchLinksCount}
              isBranchCollapsed={data.isBranchCollapsed}
              onToggleExpand={onToggleExpand}
              onExpandGroup={onExpandGroup}
              t={t}
            />
          </div>

          {showWing && (
            <V2TraceNodeDetailWing node={node} stageTheme={stageTheme} t={t} />
          )}
        </div>
      </div>
    );
  },
  (prev, next) =>
    prev.selected === next.selected &&
    prev.dragging === next.dragging &&
    prev.data.node === next.data.node &&
    prev.data.allowEdit === next.data.allowEdit &&
    prev.data.isExpanded === next.data.isExpanded &&
    prev.data.handleRole === next.data.handleRole &&
    prev.data.direction === next.data.direction &&
    prev.data.collapsedChildrenCount === next.data.collapsedChildrenCount &&
    prev.data.collapsedGroupId === next.data.collapsedGroupId &&
    prev.data.branchGroupId === next.data.branchGroupId &&
    prev.data.branchLinksCount === next.data.branchLinksCount &&
    prev.data.isBranchCollapsed === next.data.isBranchCollapsed,
);
