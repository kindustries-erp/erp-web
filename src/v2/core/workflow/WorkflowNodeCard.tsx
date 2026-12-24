import React from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";

import {
  WORKFLOW_CARD_MIN_HEIGHT,
  WORKFLOW_NODE_WIDTH,
  type WorkflowCanvasIconName,
  type WorkflowCanvasNodeKind,
  type WorkflowCanvasTone,
} from "./workflowTypes";

import { useWorkflowThemeContext } from "./useWorkflowTheme";
import { WorkflowCardControls } from "./WorkflowCardControls";
import type {
  WorkflowCardAction as CardAction,
  WorkflowHeaderAction,
} from "./workflowCardAction.type";
import { WorkflowCardStep } from "./WorkflowCardStep";

export const HANDLE_SIDES = ["top", "right", "bottom", "left"] as const;
export type HandleSide = (typeof HANDLE_SIDES)[number];

const SIDE_POSITION: Record<HandleSide, Position> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};

export interface WorkflowCardData extends Record<string, unknown> {
  title: string;
  badges: string[];
  kind: WorkflowCanvasNodeKind;
  statusCode?: number;
  step?: number;
  /** Màu nhóm module: thay vạch trái theo loại thẻ. */
  tone?: WorkflowCanvasTone;
  /** Chữ nhóm nhỏ phía trên tên thẻ (đã dịch). */
  group?: string;
  /** Mờ đi khi đang làm nổi một luồng không đi qua thẻ này. */
  dimmed?: boolean;
  /** Thẻ đang được chọn: có viền nhấn. */
  selected?: boolean;
  minHeight?: number;
  /** Nút mở trang hoặc ổ khóa; chỉ có `icon` khi đang xuất file. */
  action?: CardAction;
}

export interface WorkflowLaneData extends Record<string, unknown> {
  title: string;
  tone: WorkflowCanvasTone;
  headerSide: "top" | "left";
  icon?: WorkflowCanvasIconName;
  headerWidth?: number;
  /** Có thì tên lane là liên kết mở trang chi tiết. */
  action?: WorkflowHeaderAction;
}

export interface WorkflowColumnData extends Record<string, unknown> {
  title: string;
  /** Có thì tên cột là liên kết mở trang chi tiết. */
  action?: WorkflowHeaderAction;
}

export interface WorkflowHeadingData extends Record<string, unknown> {
  title: string;
  description: string;
}

export interface WorkflowCornerData extends Record<string, unknown> {
  title: string;
}

export type WorkflowCardNode = Node<WorkflowCardData, "workflow-card">;
export type WorkflowLaneNode = Node<WorkflowLaneData, "workflow-lane">;
export type WorkflowColumnNode = Node<WorkflowColumnData, "workflow-column">;
export type WorkflowHeadingNode = Node<WorkflowHeadingData, "workflow-heading">;
export type WorkflowCornerNode = Node<WorkflowCornerData, "workflow-corner">;

const HIDDEN_HANDLE = {
  opacity: 0,
  width: 6,
  height: 6,
  minWidth: 0,
  minHeight: 0,
} as const;

export function WorkflowCardNode({ data }: NodeProps<WorkflowCardNode>) {
  const { card, tones, kindAccent, statusBorder } = useWorkflowThemeContext();
  const statusColor =
    data.statusCode !== undefined ? statusBorder[data.statusCode] : undefined;
  const { action } = data;
  const Icon = action?.icon;
  const opacity = data.dimmed ? 0.3 : action?.locked ? 0.5 : 1;
  const accent = data.tone ? tones[data.tone].accent : kindAccent[data.kind];

  return (
    <div
      aria-disabled={action?.locked || undefined}
      style={{
        position: "relative",
        // Thẻ có hành động: nội dung xếp dọc và canh giữa theo chiều cao thẻ.
        ...(action && {
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }),
        width: WORKFLOW_NODE_WIDTH,
        minHeight: data.minHeight ?? WORKFLOW_CARD_MIN_HEIGHT,
        boxSizing: "border-box",
        padding: "8px 10px 8px 12px",
        borderRadius: 6,
        border: statusColor
          ? `2px solid ${statusColor}`
          : `1px solid ${card.border}`,
        borderLeft: `4px solid ${accent}`,
        backgroundColor: card.background,
        color: card.text,
        boxShadow: data.selected
          ? `0 0 0 3px ${accent}66, ${card.selectedShadow}`
          : card.shadow,
        opacity,
        cursor: action?.locked ? "not-allowed" : "pointer",
        transition: "opacity 150ms ease, box-shadow 150ms ease",
      }}
    >
      {HANDLE_SIDES.map((side) => (
        <React.Fragment key={side}>
          <Handle
            id={`t-${side}`}
            type="target"
            position={SIDE_POSITION[side]}
            style={HIDDEN_HANDLE}
          />
          <Handle
            id={`s-${side}`}
            type="source"
            position={SIDE_POSITION[side]}
            style={HIDDEN_HANDLE}
          />
        </React.Fragment>
      ))}
      {data.step !== undefined && <WorkflowCardStep value={data.step} />}
      {data.group && (
        <div
          style={{
            marginBottom: 2,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 0.4,
            color: accent,
            textTransform: "uppercase",
          }}
        >
          {data.group}
        </div>
      )}
      <div
        style={{
          fontSize: action ? 15 : 13,
          fontWeight: 700,
          lineHeight: 1.3,
          overflowWrap: "anywhere",
          ...(action && { display: "flex", gap: 8, paddingRight: 28 }),
        }}
      >
        {Icon && <Icon size={18} className="mt-px shrink-0" />}
        {data.title}
      </div>
      {data.badges.length > 0 && (
        <ul
          style={{
            margin: "3px 0 0",
            ...(action && { paddingRight: 28 }),
            padding: 0,
            listStyle: "none",
            fontSize: 11,
            lineHeight: 1.35,
            color: card.muted,
          }}
        >
          {data.badges.map((badge) => (
            <li key={badge}>• {badge}</li>
          ))}
        </ul>
      )}
      {action && (action.locked || action.href) && (
        <WorkflowCardControls
          title={data.title}
          action={action}
          selected={data.selected}
        />
      )}
    </div>
  );
}
