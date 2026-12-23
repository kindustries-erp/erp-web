import React from "react";
import { type NodeProps } from "@xyflow/react";

import { LANE_HEADER_LEFT, LANE_HEADER_TOP } from "./canvasHeaderRects";
import {
  ColumnHeaderCell,
  CornerHeaderCell,
  LaneHeaderBar,
} from "./WorkflowHeaderCells";
import { useWorkflowThemeContext } from "./useWorkflowTheme";
import type {
  WorkflowColumnNode as ColumnNodeType,
  WorkflowCornerNode as CornerNodeType,
  WorkflowHeadingNode as HeadingNodeType,
  WorkflowLaneNode as LaneNodeType,
} from "./WorkflowNodeCard";

export function WorkflowLaneNode({
  data,
  width,
  height,
}: NodeProps<LaneNodeType>) {
  const tone = useWorkflowThemeContext().tones[data.tone];
  const isLeft = data.headerSide === "left";

  return (
    <div
      style={{
        width,
        height,
        boxSizing: "border-box",
        border: `1px solid ${tone.border}`,
        borderRadius: 8,
        backgroundColor: tone.body,
        display: "flex",
        flexDirection: isLeft ? "row" : "column",
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <LaneHeaderBar
        title={data.title}
        tone={data.tone}
        icon={data.icon}
        action={data.action}
        style={{
          flex: isLeft
            ? `0 0 ${data.headerWidth ?? LANE_HEADER_LEFT}px`
            : `0 0 ${LANE_HEADER_TOP}px`,
        }}
      />
    </div>
  );
}

export function WorkflowColumnNode({
  data,
  width,
  height,
}: NodeProps<ColumnNodeType>) {
  const { header } = useWorkflowThemeContext();
  return (
    <div
      style={{
        width,
        height,
        boxSizing: "border-box",
        borderLeft: `1px dashed ${header.guide}`,
        borderRight: `1px dashed ${header.guide}`,
        pointerEvents: "none",
      }}
    >
      <ColumnHeaderCell title={data.title} action={data.action} />
    </div>
  );
}

/** Ô góc trên bên trái của lưới end-user: "Bộ phận \ Giai đoạn". */
export function WorkflowCornerNode({
  data,
  width,
  height,
}: NodeProps<CornerNodeType>) {
  return <CornerHeaderCell title={data.title} style={{ width, height }} />;
}

/** Khối tiêu đề + mô tả, chỉ hiện trong lúc xuất PNG/PDF. */
export function WorkflowHeadingNode({
  data,
  width,
}: NodeProps<HeadingNodeType>) {
  const { heading } = useWorkflowThemeContext();
  return (
    <div
      style={{
        width,
        boxSizing: "border-box",
        padding: "0 0 12px",
        pointerEvents: "none",
        color: heading.text,
      }}
    >
      <div style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.2 }}>
        {data.title}
      </div>
      <div
        style={{
          marginTop: 6,
          fontSize: 15,
          color: heading.muted,
          lineHeight: 1.4,
        }}
      >
        {data.description}
      </div>
    </div>
  );
}
