import { FitOnResize, FitWidthOnResize } from "./WorkflowCanvasFit";
import { WorkflowFrozenHeaders } from "./WorkflowFrozenHeaders";
import type { WorkflowHeaderActions } from "./workflowCardAction.type";
import type { WorkflowBounds } from "./useWorkflowExport";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

interface WorkflowViewportAidsProps {
  canvas: WorkflowCanvasDefinition;
  t: (key: string, fallback: string) => string;
  showRead: boolean;
  headerActions?: WorkflowHeaderActions;
  bounds: WorkflowBounds;
  /** Sơ đồ vừa theo chiều ngang và cuộn được: bật tiêu đề cố định. */
  widthFit: boolean;
  alignStart: boolean;
  /** Tắt tiêu đề cố định khi đang xuất PNG/PDF. */
  frozen: boolean;
}

/** Phần phụ trợ đặt trong `<ReactFlow>`: tự vừa khung và tiêu đề cố định khi cuộn. */
export function WorkflowViewportAids({
  canvas,
  t,
  showRead,
  headerActions,
  bounds,
  widthFit,
  alignStart,
  frozen,
}: WorkflowViewportAidsProps) {
  if (!widthFit) return <FitOnResize canvasId={canvas.id} />;
  return (
    <>
      {frozen && (
        <WorkflowFrozenHeaders
          canvas={canvas}
          t={t}
          showRead={showRead}
          headerActions={headerActions}
        />
      )}
      <FitWidthOnResize
        bounds={bounds}
        minZoom={canvas.fitMinZoom}
        alignStart={alignStart}
      />
    </>
  );
}
