import React from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  TraceabilityViewMode,
  type TraceabilityNodeType,
} from "../../types/traceability.type";
import { V2TraceLinkTypeMenu } from "./V2TraceLinkTypeMenu";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TraceTooltip } from "../trace-node/traceNode.helper";

export interface V2TraceToolbarProps {
  linkedCount: number;
  rootDocNo?: string;
  canLink: boolean;
  linkTypes: TraceabilityNodeType[];
  linkOpen: boolean;
  onLinkOpenChange: (open: boolean) => void;
  onSelectLinkType: (type: TraceabilityNodeType) => void;
  viewMode: TraceabilityViewMode;
  onViewModeChange: (mode: TraceabilityViewMode) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const VIEW_KEYS: { mode: TraceabilityViewMode; key: string }[] = [
  {
    mode: TraceabilityViewMode.CANVAS,
    key: "v2.traceability.toolbar.viewCanvas",
  },
  {
    mode: TraceabilityViewMode.PIPELINE,
    key: "v2.traceability.toolbar.viewPipeline",
  },
  {
    mode: TraceabilityViewMode.TABLE,
    key: "v2.traceability.toolbar.viewTable",
  },
];

/** Thanh trên sơ đồ: số chứng từ, nút ghép nối, chuyển chế độ xem, và toàn màn hình */
export function V2TraceToolbar(props: V2TraceToolbarProps) {
  const { t } = useV2Translation();
  const {
    linkedCount,
    rootDocNo,
    canLink,
    viewMode,
    onViewModeChange,
    isFullscreen,
    onToggleFullscreen,
  } = props;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <V2Text as="div" className="text-xs font-medium text-muted-fg">
          {t("v2.traceability.toolbar.total", { count: linkedCount })}
        </V2Text>
        {isFullscreen && rootDocNo && (
          <V2Badge
            variant="secondary"
            data-testid="v2-trace-fullscreen-root-docno"
            className="font-mono"
          >
            {rootDocNo}
          </V2Badge>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {canLink && (
          <V2TraceLinkTypeMenu
            types={props.linkTypes}
            open={props.linkOpen}
            onOpenChange={props.onLinkOpenChange}
            onSelect={props.onSelectLinkType}
          />
        )}

        <div className="flex items-center gap-1 rounded-lg border border-border bg-muted p-0.5  ">
          {VIEW_KEYS.map(({ mode, key }) => (
            <V2Button
              key={mode}
              type="button"
              variant={viewMode === mode ? "pill-tab" : "ghost"}
              size="pill-sm"
              aria-pressed={viewMode === mode}
              onClick={() => onViewModeChange(mode)}
            >
              {t(key)}
            </V2Button>
          ))}
        </div>

        <V2TraceTooltip
          content={
            isFullscreen
              ? t("v2.traceability.toolbar.exitFullscreen")
              : t("v2.traceability.toolbar.fullscreen")
          }
        >
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            data-testid="v2-trace-fullscreen-btn"
            aria-label={
              isFullscreen
                ? t("v2.traceability.toolbar.exitFullscreen")
                : t("v2.traceability.toolbar.fullscreen")
            }
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </V2Button>
        </V2TraceTooltip>
      </div>
    </div>
  );
}
