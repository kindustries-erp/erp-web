import * as React from "react";
import {
  ProcessGuideNodeKind,
  type ProcessGuideLayout,
} from "../../processGuide.type";

/** Lớp nét vẽ: nền làn, mũi tên và hình thoi của điểm rẽ. */
export const ProcessGuideBoardLines: React.FC<{
  layout: ProcessGuideLayout;
}> = ({ layout }) => {
  const arrowId = React.useId();
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 text-muted-foreground"
      width={layout.width}
      height={layout.height}
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0L10 5L0 10z" fill="currentColor" />
        </marker>
      </defs>
      {layout.lanes.map(({ lane, ...box }) => (
        <rect
          key={lane.id}
          {...box}
          className={lane.auto ? "fill-muted stroke-border" : "stroke-border"}
          fill="none"
        />
      ))}
      {layout.nodes
        .filter(({ node }) => node.kind === ProcessGuideNodeKind.DECISION)
        .map(({ node, x, y, width, height }) => (
          <path
            key={node.id}
            d={`M${x + width / 2} ${y}L${x + width} ${y + height / 2}L${x + width / 2} ${y + height}L${x} ${y + height / 2}z`}
            className="fill-warning-bg stroke-warning"
            strokeWidth="1.5"
          />
        ))}
      {layout.edges.map(({ edge, points }) => (
        <path
          key={`${edge.from}-${edge.to}`}
          d={`M${points.map((p) => p.join(" ")).join("L")}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          markerEnd={`url(#${arrowId})`}
        />
      ))}
    </svg>
  );
};
ProcessGuideBoardLines.displayName = "ProcessGuideBoardLines";
