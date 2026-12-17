import React from "react";
import { Edit3, ExternalLink, Lock, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { V2TraceTooltip } from "./traceNode.helper";

export interface V2TraceNodeActionsProps {
  isCurrent: boolean;
  restricted: boolean;
  requiredResource: string;
  canUnlink: boolean;
  canOpen: boolean;
  isManual: boolean;
  onUnlink: (event: React.MouseEvent) => void;
  onOpen: (event: React.MouseEvent) => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}

const stopDragProps = {
  onPointerDown: (e: React.SyntheticEvent) => e.stopPropagation(),
  onMouseDown: (e: React.SyntheticEvent) => e.stopPropagation(),
};

/** Cụm action góc phải header thẻ chứng từ: Đang xem, Gỡ liên kết, Mở chi tiết / Sửa tay */
export function V2TraceNodeActions({
  isCurrent,
  restricted,
  requiredResource,
  canUnlink,
  canOpen,
  isManual,
  onUnlink,
  onOpen,
  t,
}: V2TraceNodeActionsProps) {
  const openTitle = isManual
    ? t("v2.traceability.node.editManual")
    : t("v2.traceability.node.openDetail");
  const unlinkTitle = t("v2.traceability.node.unlink");
  const lockTitle = `${t("v2.traceability.node.noPermission")} (${requiredResource})`;
  const actionClass =
    "h-6 w-6 nodrag nopan opacity-75 group-hover:opacity-100 transition-opacity";

  return (
    <div className="flex flex-shrink-0 items-center gap-1">
      {isCurrent && (
        <V2Text
          as="span"
          className="rounded-full border border-[color-mix(in_srgb,var(--primary)_32%,var(--border))] bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-foreground shadow-2xs"
        >
          {t("v2.traceability.node.current")}
        </V2Text>
      )}

      {canUnlink && (
        <V2TraceTooltip content={unlinkTitle}>
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className={cn(
              actionClass,
              "text-muted-fg hover:bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] hover:text-destructive",
            )}
            aria-label={unlinkTitle}
            onClick={onUnlink}
            {...stopDragProps}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </V2Button>
        </V2TraceTooltip>
      )}

      {restricted ? (
        <V2TraceTooltip content={lockTitle}>
          <span
            aria-label={lockTitle}
            className="cursor-not-allowed rounded p-1 text-muted-fg"
          >
            <Lock className="h-3.5 w-3.5" />
          </span>
        </V2TraceTooltip>
      ) : (
        canOpen &&
        !isCurrent && (
          <V2TraceTooltip content={openTitle}>
            <V2Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className={cn(
                actionClass,
                "text-muted-fg hover:bg-muted hover:text-foreground",
              )}
              aria-label={openTitle}
              onClick={onOpen}
              {...stopDragProps}
            >
              {isManual ? (
                <Edit3 className="h-3.5 w-3.5 text-primary" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )}
            </V2Button>
          </V2TraceTooltip>
        )
      )}
    </div>
  );
}
