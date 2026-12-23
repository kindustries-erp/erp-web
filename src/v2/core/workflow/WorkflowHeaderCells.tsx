import type { CSSProperties } from "react";

import { WorkflowHeaderTitle } from "./WorkflowHeaderTitle";
import { WORKFLOW_ICONS } from "./workflowIcons";
import { useWorkflowThemeContext } from "./useWorkflowTheme";
import type { WorkflowHeaderAction } from "./workflowCardAction.type";
import type {
  WorkflowCanvasIconName,
  WorkflowCanvasTone,
} from "./workflowTypes";

/**
 * Phần trình bày của tiêu đề cột, thanh tên lane và ô góc. Node trên sơ đồ và lớp tiêu đề cố
 * định khi cuộn (`WorkflowFrozenHeaders`) dùng chung để hai nơi luôn giống nhau.
 */
interface LaneHeaderBarProps {
  title: string;
  tone: WorkflowCanvasTone;
  icon?: WorkflowCanvasIconName;
  action?: WorkflowHeaderAction;
  style?: CSSProperties;
}

export function LaneHeaderBar({
  title,
  tone: toneName,
  icon,
  action,
  style,
}: LaneHeaderBarProps) {
  const tone = useWorkflowThemeContext().tones[toneName];
  const Icon = icon ? WORKFLOW_ICONS[icon] : undefined;
  return (
    <div
      style={{
        boxSizing: "border-box",
        backgroundColor: tone.header,
        color: tone.text,
        borderLeft: `4px solid ${tone.accent}`,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        fontSize: 13,
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: 0.3,
        lineHeight: 1.25,
        ...style,
      }}
    >
      {Icon && <Icon size={16} strokeWidth={2.25} style={{ flexShrink: 0 }} />}
      <WorkflowHeaderTitle title={title} action={action} />
    </div>
  );
}

interface ColumnHeaderCellProps {
  title: string;
  action?: WorkflowHeaderAction;
  style?: CSSProperties;
}

export function ColumnHeaderCell({
  title,
  action,
  style,
}: ColumnHeaderCellProps) {
  const { header } = useWorkflowThemeContext();
  return (
    <div
      style={{
        boxSizing: "border-box",
        textAlign: "center",
        fontSize: 12,
        fontWeight: 700,
        color: header.text,
        padding: "12px 6px",
        border: `1px solid ${header.border}`,
        borderBottom: `2px solid ${header.borderStrong}`,
        backgroundColor: header.background,
        textTransform: "uppercase",
        letterSpacing: 0.3,
        ...style,
      }}
    >
      <WorkflowHeaderTitle title={title} action={action} />
    </div>
  );
}

export function CornerHeaderCell({
  title,
  style,
}: {
  title: string;
  style?: CSSProperties;
}) {
  const { header } = useWorkflowThemeContext();
  return (
    <div
      style={{
        boxSizing: "border-box",
        border: `1px solid ${header.border}`,
        backgroundColor: header.background,
        color: header.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 6,
        fontSize: 12,
        fontWeight: 700,
        textAlign: "center",
        pointerEvents: "none",
        ...style,
      }}
    >
      {title}
    </div>
  );
}
