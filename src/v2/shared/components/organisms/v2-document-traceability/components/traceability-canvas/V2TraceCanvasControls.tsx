import React from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Divider } from "@/v2/shared/components/atoms/v2-divider";
import {
  Maximize,
  Minus,
  Network,
  Plus,
  V2Icon,
} from "@/v2/shared/components/atoms/v2-icon";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";
import { V2TraceTooltip } from "../trace-node/traceNode.helper";

export interface V2TraceCanvasControlsProps {
  direction: TraceabilityLayoutDirection;
  minZoom: number;
  maxZoom: number;
  onToggleDirection?: () => void;
  className?: string;
}

const CONTROL_BTN_CLS =
  "h-7 w-7 rounded-full text-muted-fg transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40";

/**
 * Thanh điều khiển nổi góc dưới trái của Canvas: thu phóng, vừa khung nhìn và đổi hướng bố cục.
 * Dùng V2 Atoms + AppTooltip để đồng bộ với tất cả theme (Light/Dark/Modern/Classic).
 */
export const V2TraceCanvasControls = React.memo(function V2TraceCanvasControls({
  direction,
  minZoom,
  maxZoom,
  onToggleDirection,
  className,
}: V2TraceCanvasControlsProps) {
  const { t } = useV2Translation();
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const zoom = useStore((s) => s.transform[2]);

  const zoomInLabel = t("v2.traceability.canvas.zoomIn");
  const zoomOutLabel = t("v2.traceability.canvas.zoomOut");
  const fitViewLabel = t("v2.traceability.canvas.fitView");
  const toggleLabel =
    direction === TraceabilityLayoutDirection.HORIZONTAL
      ? t("v2.traceability.canvas.toVertical")
      : t("v2.traceability.canvas.toHorizontal");

  const atMaxZoom = zoom >= maxZoom - 0.01;
  const atMinZoom = zoom <= minZoom + 0.01;

  return (
    <div
      role="toolbar"
      aria-label={t("v2.traceability.canvas.fitView")}
      data-testid="v2-trace-canvas-controls"
      className={cn(
        "pointer-events-auto absolute bottom-3.5 left-3.5 z-20 flex flex-col items-center gap-0.5 rounded-full border border-border bg-surface p-1 shadow-sm transition-colors",
        className,
      )}
    >
      <V2TraceTooltip content={zoomInLabel} side="right">
        <V2Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-testid="v2-trace-zoom-in-btn"
          aria-label={zoomInLabel}
          disabled={atMaxZoom}
          onClick={() => void zoomIn({ duration: 200 })}
          className={CONTROL_BTN_CLS}
        >
          <V2Icon icon={Plus} size={14} />
        </V2Button>
      </V2TraceTooltip>

      <V2TraceTooltip content={zoomOutLabel} side="right">
        <V2Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-testid="v2-trace-zoom-out-btn"
          aria-label={zoomOutLabel}
          disabled={atMinZoom}
          onClick={() => void zoomOut({ duration: 200 })}
          className={CONTROL_BTN_CLS}
        >
          <V2Icon icon={Minus} size={14} />
        </V2Button>
      </V2TraceTooltip>

      <V2TraceTooltip content={fitViewLabel} side="right">
        <V2Button
          type="button"
          variant="ghost"
          size="icon-sm"
          data-testid="v2-trace-fit-view-btn"
          aria-label={fitViewLabel}
          onClick={() => void fitView({ padding: 0.15, duration: 240 })}
          className={CONTROL_BTN_CLS}
        >
          <V2Icon icon={Maximize} size={14} />
        </V2Button>
      </V2TraceTooltip>

      {onToggleDirection && (
        <>
          <V2Divider orientation="horizontal" className="my-0.5 w-4" />
          <V2TraceTooltip content={toggleLabel} side="right">
            <V2Button
              type="button"
              variant="ghost"
              size="icon-sm"
              data-testid="v2-trace-toggle-direction-btn"
              aria-label={toggleLabel}
              onClick={onToggleDirection}
              className={CONTROL_BTN_CLS}
            >
              <V2Icon
                icon={Network}
                size={14}
                className={cn(
                  "transition-transform duration-200",
                  direction === TraceabilityLayoutDirection.HORIZONTAL &&
                    "-rotate-90",
                )}
              />
            </V2Button>
          </V2TraceTooltip>
        </>
      )}
    </div>
  );
});
