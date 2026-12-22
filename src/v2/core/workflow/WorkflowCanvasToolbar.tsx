import type { ReactNode } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import {
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  ScanSearch,
  X,
} from "lucide-react";

import { V2Button, V2Divider, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

import { WorkflowCanvasVariant } from "./WorkflowCanvas.type";
import type { WorkflowCanvasOption } from "./ToolbarSelect";
import { WorkflowCanvasLegend } from "./WorkflowCanvasLegend";
import {
  WorkflowToolbarSelects,
  type WorkflowToolbarFlow,
} from "./WorkflowToolbarSelects";

export type { WorkflowCanvasOption } from "./ToolbarSelect";
export type { WorkflowToolbarFlow } from "./WorkflowToolbarSelects";

export interface WorkflowCanvasToolbarLabels {
  zoomIn: string;
  zoomOut: string;
  fit: string;
  enterFullscreen: string;
  exitFullscreen: string;
  showRead: string;
  hideRead: string;
  step: string;
  solidArrow: string;
  dashedArrow: string;
  readArrow: string;
  completed: string;
  cancelled: string;
  canvasLabel: string;
  versionLabel: string;
  flowsLabel: string;
  flowAll: string;
  flowAllHint: string;
  clearSelection: string;
}

interface WorkflowCanvasToolbarProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  showReadEdges: boolean;
  onToggleReadEdges: () => void;
  hasReadEdges: boolean;
  labels: WorkflowCanvasToolbarLabels;
  /** Danh sách sơ đồ để chọn (End user, Dev) và sơ đồ đang xem. */
  canvasOptions?: WorkflowCanvasOption[];
  activeCanvasId: string;
  onSelectCanvas?: (canvasId: string) => void;
  /** Chú giải ký hiệu; tắt ở sơ đồ điều hướng vì không dùng các ký hiệu đó. */
  showLegend?: boolean;
  /** Phiên bản sơ đồ (ô chọn chỉ hiện khi có từ 2 bản). */
  versionOptions?: WorkflowCanvasOption[];
  activeVersionId?: string;
  onSelectVersion?: (versionId: string) => void;
  flows?: WorkflowToolbarFlow[];
  /** Luồng đang làm nổi; `null` khi xem tất cả hoặc đang chọn một thẻ. */
  activeFlow: string | null;
  onSelectFlow: (flowId: string | null) => void;
  /** Đang chọn một thẻ: hiện nút "Bỏ chọn thẻ". */
  hasSelectedNode: boolean;
  onClearSelection: () => void;
  /** Khung fullscreen của canvas, dùng làm nơi portal danh sách của ô chọn. */
  portalContainer?: HTMLElement | null;
  /** Nút riêng của host, nằm sát phải. */
  actions?: ReactNode;
  /** Thay cách làm của nút "Vừa khung"; mặc định co cả sơ đồ vào khung. */
  onFit?: () => void;
  /** Kiểu hiển thị thanh công cụ theo WorkflowCanvasVariant (SEAMLESS bỏ nền đặc và padding ngang). */
  variant?: WorkflowCanvasVariant;
}

const ICON_BUTTON = "h-11 w-11 sm:h-7 sm:w-7";
const TEXT_BUTTON = "h-11 gap-1.5 sm:h-7";

/**
 * Thanh công cụ một hàng nằm trên khung canvas (không đè lên sơ đồ):
 * dropdown Sơ đồ, Phiên bản, Luồng tự động, zoom (− % +), "Vừa khung", "Toàn màn hình",
 * luồng đọc, bỏ chọn thẻ và chú giải.
 */
export function WorkflowCanvasToolbar({
  isFullscreen,
  onToggleFullscreen,
  showReadEdges,
  onToggleReadEdges,
  hasReadEdges,
  labels,
  canvasOptions,
  activeCanvasId,
  onSelectCanvas,
  showLegend = true,
  versionOptions,
  activeVersionId,
  onSelectVersion,
  flows,
  activeFlow,
  onSelectFlow,
  hasSelectedNode,
  onClearSelection,
  portalContainer,
  actions,
  onFit,
  variant = WorkflowCanvasVariant.FRAMED,
}: WorkflowCanvasToolbarProps) {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const zoomPercent = useStore((state) => Math.round(state.transform[2] * 100));
  const fullscreenLabel = isFullscreen
    ? labels.exitFullscreen
    : labels.enterFullscreen;
  const readLabel = showReadEdges ? labels.hideRead : labels.showRead;
  const isSeamless =
    variant === WorkflowCanvasVariant.SEAMLESS && !isFullscreen;

  return (
    <div
      className={cn(
        "text-xs text-foreground",
        isSeamless
          ? "border-b border-border bg-transparent px-0 pb-2 pt-0"
          : "border-b border-border bg-card px-3 py-2",
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <WorkflowToolbarSelects
          labels={labels}
          canvasOptions={canvasOptions}
          activeCanvasId={activeCanvasId}
          onSelectCanvas={onSelectCanvas}
          versionOptions={versionOptions}
          activeVersionId={activeVersionId}
          onSelectVersion={onSelectVersion}
          flows={flows}
          activeFlow={activeFlow}
          onSelectFlow={onSelectFlow}
          portalContainer={portalContainer}
        />
        <V2Divider className="mx-1 h-5" />
        <V2Button
          variant="outline"
          size="icon-sm"
          className={ICON_BUTTON}
          title={labels.zoomOut}
          aria-label={labels.zoomOut}
          onClick={() => void zoomOut()}
        >
          <Minus className="h-3.5 w-3.5" />
        </V2Button>
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className="w-12 text-center tabular-nums"
        >
          {zoomPercent}%
        </V2Text>
        <V2Button
          variant="outline"
          size="icon-sm"
          className={ICON_BUTTON}
          title={labels.zoomIn}
          aria-label={labels.zoomIn}
          onClick={() => void zoomIn()}
        >
          <Plus className="h-3.5 w-3.5" />
        </V2Button>
        <V2Button
          variant="outline"
          size="sm"
          className={TEXT_BUTTON}
          leftIcon={<ScanSearch className="h-3.5 w-3.5" />}
          onClick={
            onFit ?? (() => void fitView({ padding: 0.05, duration: 200 }))
          }
        >
          {labels.fit}
        </V2Button>
        <V2Button
          variant="outline"
          size="sm"
          className={TEXT_BUTTON}
          aria-label={fullscreenLabel}
          leftIcon={
            isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )
          }
          onClick={onToggleFullscreen}
        >
          {fullscreenLabel}
        </V2Button>
        {hasReadEdges && (
          <V2Button
            variant="outline"
            size="sm"
            className={cn(TEXT_BUTTON, showReadEdges && "bg-accent")}
            aria-pressed={showReadEdges}
            leftIcon={
              showReadEdges ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )
            }
            onClick={onToggleReadEdges}
          >
            {readLabel}
          </V2Button>
        )}
        {hasSelectedNode && (
          <V2Button
            variant="outline"
            size="sm"
            className={cn(
              TEXT_BUTTON,
              "border-foreground bg-accent font-semibold",
            )}
            leftIcon={<X className="h-3.5 w-3.5" />}
            onClick={onClearSelection}
          >
            {labels.clearSelection}
          </V2Button>
        )}

        {showLegend && <WorkflowCanvasLegend labels={labels} />}
        {actions && (
          <div className="ml-auto flex items-center gap-1.5">{actions}</div>
        )}
      </div>
    </div>
  );
}
