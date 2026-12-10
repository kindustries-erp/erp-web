import React from "react";
import { Lock } from "lucide-react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";
import type { TraceNodeData } from "../../types/traceability.flow.type";
import { formatTraceAmount } from "../../utils/traceability.format";
import { getStageForDocType } from "../../utils/traceability.helper";
import {
  getTraceabilityVisualMeta,
  isManualSettlementNode,
} from "../../utils/traceability.visual";
import { V2TraceNodeHandles } from "./V2TraceNodeHandles";
import { getStageTheme } from "./V2TraceNodeCategoryHeader";
import {
  getDocTypeIcon,
  getTraceNodeCardClassName,
  V2TraceTooltip,
} from "./traceNode.helper";

export interface V2TraceMinimalNodeProps {
  data: TraceNodeData;
  selected?: boolean;
  dragging?: boolean;
}

/** Thẻ chứng từ tối giản cho Mini Canvas: giữ dải màu, loại chứng từ, mã và số tiền gọn */
export const V2TraceMinimalNode = React.memo(function V2TraceMinimalNode({
  data,
  selected,
  dragging,
}: V2TraceMinimalNodeProps) {
  const { t } = useV2Translation();
  const {
    node,
    allowEdit,
    actions,
    handleRole = "middle",
    direction = TraceabilityLayoutDirection.HORIZONTAL,
  } = data;

  const meta = getTraceabilityVisualMeta(node);
  const stage = getStageForDocType(node.docType);
  const stageTheme = getStageTheme(stage.key);
  const isJournal = node.docType === "JOURNAL_ENTRY";
  const isManual = isManualSettlementNode(node);
  const canOpen =
    !node.restricted &&
    node.hasPermission !== false &&
    !isJournal &&
    (!isManual || allowEdit);

  const handleOpen = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!canOpen) return;
    if (isManual) actions.onEditManualSettlement?.(node);
    else actions.onOpenDocument?.(node);
  };

  const amount = Number(node.netOffAmount || node.amount || 0);
  const amountText = node.restricted
    ? "***"
    : amount > 0
      ? `${meta.amountPrefix ?? ""}${formatTraceAmount(amount)}`
      : "—";
  const displayDocNo =
    node.docNo?.trim() || t("v2.traceability.node.noDocNo", "Chưa có số");
  const partnerText = node.restricted
    ? t("v2.traceability.node.restricted", "Giới hạn")
    : node.partnerName || node.title || "";
  const tooltipText = [t(meta.fullTitleKey), displayDocNo, partnerText]
    .filter(Boolean)
    .join(" · ");

  return (
    <V2TraceTooltip content={tooltipText}>
      <div
        onDoubleClick={handleOpen}
        data-testid="v2-trace-minimal-node"
        data-selected={selected ? "true" : "false"}
        className={cn(
          "group relative z-10 w-[190px] h-[62px] cursor-pointer",
          node.restricted && "cursor-default",
        )}
      >
        <V2TraceNodeHandles role={handleRole} direction={direction} />

        <div
          className={cn(
            getTraceNodeCardClassName({
              selected,
              isCurrent: Boolean(node.isCurrent),
              dragging,
              restricted: Boolean(node.restricted),
            }),
            "h-full w-full flex-col justify-between px-2.5 py-2 pl-3",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 z-10 transition-[width] duration-200",
              selected || node.isCurrent ? "w-[4px]" : "w-[3px]",
              stageTheme.accentStripCls,
            )}
          />

          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className={cn(
                "flex shrink-0 items-center gap-0.5 rounded border px-1 py-0.5 font-mono text-[10px] font-bold leading-none",
                meta.badgeCls,
              )}
            >
              {getDocTypeIcon(meta.docType)}
              {meta.label}
            </span>
            {node.restricted ? (
              <Lock className="h-3 w-3 shrink-0 text-muted-fg" />
            ) : null}
            <V2Text
              as="span"
              className="truncate font-mono text-[11px] font-bold text-foreground"
            >
              {displayDocNo}
            </V2Text>
          </div>

          <div className="flex items-center justify-between gap-1.5 min-w-0">
            <V2Text
              as="span"
              className="truncate text-[10px] text-muted-fg flex-1"
            >
              {partnerText || "—"}
            </V2Text>
            <V2Text
              as="span"
              className="shrink-0 font-mono text-[10px] font-semibold tabular-nums text-foreground"
            >
              {amountText}
            </V2Text>
          </div>
        </div>
      </div>
    </V2TraceTooltip>
  );
});
