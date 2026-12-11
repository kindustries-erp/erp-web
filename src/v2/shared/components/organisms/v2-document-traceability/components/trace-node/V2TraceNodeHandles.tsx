import React from "react";
import { Handle, Position } from "@xyflow/react";
import { TraceabilityLayoutDirection } from "../../types/traceability.type";
import type {
  HandleSide,
  NodeHandleRole,
} from "../../types/traceability.flow.type";
import { allowedSourceSides } from "../../utils/traceability.layout.edges";

export interface V2TraceNodeHandlesProps {
  role?: NodeHandleRole;
  direction?: TraceabilityLayoutDirection;
}

const BASE_HANDLE_CLASS =
  "!h-2.5 !w-2.5 !rounded-full !border-[1.5px] !border-surface !bg-muted-fg shadow-2xs transition-all duration-200 ease-out opacity-0 group-hover:opacity-90 hover:!bg-primary hover:!scale-125 hover:opacity-100 z-30 cursor-crosshair";

const SIDE_POSITION: Record<HandleSide, Position> = {
  left: Position.Left,
  right: Position.Right,
  top: Position.Top,
  bottom: Position.Bottom,
};

/**
 * Cổng nối trên thẻ chứng từ theo vai trò & chiều sơ đồ:
 * - Node đầu (`start`): chỉ Source (ngang: Top/Right/Bottom; dọc: Left/Right/Bottom)
 * - Node cuối (`end`): 4 điểm Target
 * - Node giữa (`middle`): cả 4 điểm làm được Source & Target (qua `ConnectionMode.Loose`)
 */
export const V2TraceNodeHandles = React.memo(function V2TraceNodeHandles({
  role = "middle",
  direction = TraceabilityLayoutDirection.HORIZONTAL,
}: V2TraceNodeHandlesProps) {
  const handleType = role === "end" ? "target" : "source";
  const canStart = role !== "end";
  const canEnd = role !== "start";
  const sides = allowedSourceSides(role, direction);

  return (
    <>
      {sides.map((id) => (
        <Handle
          key={id}
          type={handleType}
          id={id}
          position={SIDE_POSITION[id]}
          isConnectableStart={canStart}
          isConnectableEnd={canEnd}
          data-handle-role={role}
          className={BASE_HANDLE_CLASS}
        />
      ))}
    </>
  );
});
