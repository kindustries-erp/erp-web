import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { ProcessGuideBox } from "../../processGuide.type";
import { layoutProcessGuide } from "../../processGuideLayout";
import { useProcessGuideBoard } from "./ProcessGuideBoard.hook";
import type { ProcessGuideBoardProps } from "./ProcessGuideBoard.type";
import { ProcessGuideBoardLines } from "./ProcessGuideBoardLines";

const place = ({ x, y, width, height }: ProcessGuideBox) => ({
  left: x,
  top: y,
  width,
  height,
});
const LANE_LABEL = "absolute flex w-[124px] items-center px-3";

/** Lưu đồ theo làn: hàng là người làm, cột là giai đoạn; bấm một ô để xem hướng dẫn của bước. */
export const ProcessGuideBoard: React.FC<ProcessGuideBoardProps> = (props) => {
  const { t } = useV2Translation();
  const layout = React.useMemo(
    () => layoutProcessGuide(props.diagram),
    [props.diagram],
  );
  const { frameRef, scale } = useProcessGuideBoard(layout.width);
  const steps = new Map(props.steps.map((step) => [step.id, step]));

  return (
    <div
      ref={frameRef}
      role="group"
      aria-label={t("v2.processGuide.boardLabel", { title: props.title })}
      data-testid="process-guide-board"
      className="overflow-hidden"
      style={{ height: layout.height * scale }}
    >
      <div
        className="relative origin-top-left"
        style={{
          width: layout.width,
          height: layout.height,
          transform: `scale(${scale})`,
        }}
      >
        <ProcessGuideBoardLines layout={layout} />
        {layout.lanes.map(({ lane, y, height }) => (
          <div key={lane.id} className={LANE_LABEL} style={{ top: y, height }}>
            <V2Text as="span" weight="semibold">
              {props.lanes[lane.id]}
            </V2Text>
          </div>
        ))}
        {layout.phases.map(({ id, ...box }) => (
          <div
            key={id}
            className="absolute flex items-center justify-center"
            style={place(box)}
          >
            <V2Text as="span" weight="semibold">
              {props.phases[id]}
            </V2Text>
          </div>
        ))}
        {layout.nodes.map(({ node, no, ...box }) => {
          const step = steps.get(node.id);
          if (!step) {
            return (
              <div
                key={node.id}
                className="absolute flex items-center justify-center px-8 text-center"
                style={place(box)}
              >
                <V2Text as="span" weight="medium" className="leading-tight">
                  {props.decisions[node.id]}
                </V2Text>
              </div>
            );
          }
          return (
            <div key={node.id} className="absolute" style={place(box)}>
              <V2Button
                type="button"
                variant="outline"
                aria-label={t("v2.processGuide.step", {
                  no,
                  title: step.title,
                })}
                aria-pressed={props.activeId === node.id}
                className={cn(
                  "h-full w-full flex-col gap-0.5 whitespace-normal px-2.5 py-2 text-center",
                  step.auto && "border-dashed",
                  props.activeId === node.id && "border-primary bg-accent",
                )}
                onClick={() => props.onSelect(node.id)}
              >
                <V2Text as="span" weight="semibold" truncate={2}>
                  {step.title}
                </V2Text>
                <V2Text as="span" color="muted" truncate={2}>
                  {step.brief}
                </V2Text>
              </V2Button>
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute -left-2.5 -top-2.5 grid h-6 w-6 place-items-center rounded-full text-xs font-semibold",
                  step.outdated
                    ? "bg-warning text-black"
                    : "bg-foreground text-background",
                )}
              >
                {no}
              </div>
            </div>
          );
        })}
        {layout.edges.map(({ edge, points, labelAt: [left, top] }) => {
          if (!edge.label) return null;
          // Đoạn ngang ngắn hơn nhãn: đặt nhãn lên trên nét vẽ để không che mũi tên
          const flat = points.some(
            ([, y], i) => i > 0 && y === top && points[i - 1][1] === top,
          );
          return (
            <div
              key={`${edge.from}-${edge.to}`}
              className={cn(
                "absolute -translate-x-1/2 px-1.5",
                flat
                  ? "-translate-y-full"
                  : "-translate-y-1/2 rounded border border-border bg-background",
              )}
              style={{ left, top }}
            >
              <V2Text as="span">{props.branches[edge.label]}</V2Text>
            </div>
          );
        })}
      </div>
    </div>
  );
};
ProcessGuideBoard.displayName = "ProcessGuideBoard";
