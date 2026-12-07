import React from "react";
import { ArrowDownLeft, ArrowUpRight, Check, Copy } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceabilityVisualMeta } from "../../utils/traceability.visual";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { getDocTypeIcon, V2TraceTooltip } from "./traceNode.helper";
import { V2TraceNodeActions } from "./V2TraceNodeActions";

export interface V2TraceNodeHeaderProps {
  meta: TraceabilityVisualMeta;
  docNo: string;
  copied: boolean;
  isCurrent: boolean;
  restricted: boolean;
  requiredResource: string;
  canUnlink: boolean;
  canOpen: boolean;
  isManual: boolean;
  statusLabel?: string;
  onCopy: (event: React.MouseEvent) => void;
  onUnlink: (event: React.MouseEvent) => void;
  onOpen: (event: React.MouseEvent) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

const stopDragProps = {
  onPointerDown: (e: React.SyntheticEvent) => e.stopPropagation(),
  onMouseDown: (e: React.SyntheticEvent) => e.stopPropagation(),
};

/** Hàng đầu thẻ: nhãn loại chứng từ, trạng thái thuế, số chứng từ và khay action hover */
export function V2TraceNodeHeader(props: V2TraceNodeHeaderProps) {
  const { meta, docNo, copied, isCurrent, restricted, canUnlink, canOpen } =
    props;
  const displayDocNo = docNo?.trim() || "";
  const copyTitle = copied
    ? props.t("v2.traceability.node.copied")
    : props.t("v2.traceability.node.copy");

  return (
    <div className="flex items-center justify-between gap-2 border-b border-[color-mix(in_srgb,var(--border)_80%,transparent)] bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] px-3 py-2">
      <div className="flex min-w-0 items-center gap-1.5">
        <V2TraceTooltip content={props.t(meta.fullTitleKey)}>
          <V2Text
            as="span"
            className={cn(
              "flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-wider shadow-2xs",
              meta.badgeCls,
            )}
          >
            {getDocTypeIcon(meta.docType)}
            {meta.isInvoiceIn && (
              <ArrowDownLeft className="h-3 w-3 opacity-80" />
            )}
            {meta.isInvoiceOut && (
              <ArrowUpRight className="h-3 w-3 opacity-80" />
            )}
            {meta.label}
          </V2Text>
        </V2TraceTooltip>

        {props.statusLabel && (
          <V2Text
            as="span"
            className={cn(
              "rounded border px-1 py-0.5 font-mono text-[10px] font-bold tracking-tight",
              meta.statusBadgeCls,
            )}
          >
            {props.statusLabel}
          </V2Text>
        )}

        <V2TraceTooltip
          content={
            displayDocNo && displayDocNo !== "***" ? displayDocNo : undefined
          }
        >
          <V2Text
            as="span"
            className={cn(
              "truncate font-mono text-[13px] font-bold",
              displayDocNo
                ? "text-foreground"
                : "font-sans text-xs font-normal italic text-muted-fg",
            )}
          >
            {displayDocNo || props.t("v2.traceability.node.noDocNo")}
          </V2Text>
        </V2TraceTooltip>

        {Boolean(displayDocNo) && displayDocNo !== "***" && (
          <V2TraceTooltip content={copyTitle}>
            <V2Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={props.onCopy}
              {...stopDragProps}
              className="nodrag nopan h-5 w-5 text-muted-fg transition-colors hover:text-foreground"
              aria-label={copyTitle}
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </V2Button>
          </V2TraceTooltip>
        )}
      </div>

      <V2TraceNodeActions
        isCurrent={isCurrent}
        restricted={restricted}
        requiredResource={props.requiredResource}
        canUnlink={canUnlink}
        canOpen={canOpen}
        isManual={props.isManual}
        onUnlink={props.onUnlink}
        onOpen={props.onOpen}
        t={props.t}
      />
    </div>
  );
}
