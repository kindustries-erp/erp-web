import type { CSSProperties, ReactNode } from "react";
import { useStore } from "@xyflow/react";

import { frozenHeaderLayout, type FrozenHeaderRect } from "./frozenHeaders";
import {
  ColumnHeaderCell,
  CornerHeaderCell,
  LaneHeaderBar,
} from "./WorkflowHeaderCells";
import type { WorkflowHeaderActions } from "./workflowCardAction.type";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

interface WorkflowFrozenHeadersProps {
  canvas: WorkflowCanvasDefinition;
  t: (key: string, fallback: string) => string;
  showRead?: boolean;
  headerActions?: WorkflowHeaderActions;
}

const Z_LANES = 6;
const Z_COLUMNS = 7;
const Z_CORNER = 8;

function Frozen({
  rect,
  zoom,
  zIndex,
  testId,
  children,
}: {
  rect: FrozenHeaderRect;
  zoom: number;
  zIndex: number;
  testId: string;
  children: (style: CSSProperties) => ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      // Nền đặc của trang lót bên dưới: bản hòa vào trang có nền tiêu đề trong suốt, thiếu lớp
      // này thì thẻ và mũi tên cuộn qua sẽ lộ ra sau tên cột.
      className="bg-background"
      style={{
        position: "absolute",
        left: rect.left,
        top: rect.top,
        zIndex,
        transform: `scale(${zoom})`,
        transformOrigin: "0 0",
        pointerEvents: "none",
      }}
    >
      {children({ width: rect.width, height: rect.height })}
    </div>
  );
}

/**
 * Lớp tiêu đề cố định khi cuộn (kiểu freeze pane): tên cột dính mép trên, tên hàng dính mép
 * trái, ô góc che phần giao. Đặt trong `<ReactFlow>`, ngoài viewport nên không trôi theo sơ đồ.
 * Chỉ tên có hành động mới nhận chuột; phần còn lại để cuộn và bấm thẻ xuyên qua.
 */
export function WorkflowFrozenHeaders({
  canvas,
  t,
  showRead = false,
  headerActions,
}: WorkflowFrozenHeadersProps) {
  const tx = useStore((state) => state.transform[0]);
  const ty = useStore((state) => state.transform[1]);
  const zoom = useStore((state) => state.transform[2]);
  const layout = frozenHeaderLayout(canvas, [tx, ty, zoom], showRead);
  if (!layout.columns.length && !layout.lanes.length) return null;

  const columnById = new Map(canvas.columns.map((c) => [c.id, c]));
  const laneById = new Map(canvas.lanes.map((l) => [l.id, l]));

  return (
    <div
      data-testid="workflow-frozen-headers"
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      {layout.lanes.map((rect) => {
        const lane = laneById.get(rect.id)!;
        return (
          <Frozen
            key={rect.id}
            rect={rect}
            zoom={zoom}
            zIndex={Z_LANES}
            testId={`frozen-lane-${rect.id}`}
          >
            {(style) => (
              <LaneHeaderBar
                title={t(lane.title.key, lane.title.fallback)}
                tone={lane.tone}
                icon={lane.icon}
                action={headerActions?.[lane.id]}
                style={style}
              />
            )}
          </Frozen>
        );
      })}
      {layout.columns.map((rect) => {
        const column = columnById.get(rect.id)!;
        return (
          <Frozen
            key={rect.id}
            rect={rect}
            zoom={zoom}
            zIndex={Z_COLUMNS}
            testId={`frozen-column-${rect.id}`}
          >
            {(style) => (
              <ColumnHeaderCell
                title={t(column.title.key, column.title.fallback)}
                action={headerActions?.[column.id]}
                style={style}
              />
            )}
          </Frozen>
        );
      })}
      {layout.corner && canvas.corner && (
        <Frozen
          rect={layout.corner}
          zoom={zoom}
          zIndex={Z_CORNER}
          testId="frozen-corner"
        >
          {(style) => (
            <CornerHeaderCell
              title={t(canvas.corner!.title.key, canvas.corner!.title.fallback)}
              style={style}
            />
          )}
        </Frozen>
      )}
    </div>
  );
}
