import { V2Text } from "@/v2/shared/components";

import type { WorkflowCanvasToolbarLabels } from "./WorkflowCanvasToolbar";

type LegendLabels = Pick<
  WorkflowCanvasToolbarLabels,
  | "step"
  | "solidArrow"
  | "dashedArrow"
  | "readArrow"
  | "completed"
  | "cancelled"
>;

/** Chú giải ký hiệu của sơ đồ (vòng số, loại mũi tên, viền hoàn tất/hủy). */
export function WorkflowCanvasLegend({ labels }: { labels: LegendLabels }) {
  return (
    <div className="ml-auto flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1">
        <V2Text
          as="span"
          variant="caption"
          weight="bold"
          className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-background"
        >
          1
        </V2Text>
        <V2Text as="span" variant="caption">
          {labels.step}
        </V2Text>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block w-6 border-t-2 border-foreground" />
        <V2Text as="span" variant="caption">
          {labels.solidArrow}
        </V2Text>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block w-6 border-t-2 border-dashed border-muted-fg" />
        <V2Text as="span" variant="caption">
          {labels.dashedArrow}
        </V2Text>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block w-6 border-t border-dotted border-faint" />
        <V2Text as="span" variant="caption">
          {labels.readArrow}
        </V2Text>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block h-3 w-4 rounded-sm border-2 border-success" />
        <V2Text as="span" variant="caption">
          {labels.completed}
        </V2Text>
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="inline-block h-3 w-4 rounded-sm border-2 border-destructive" />
        <V2Text as="span" variant="caption">
          {labels.cancelled}
        </V2Text>
      </span>
    </div>
  );
}
