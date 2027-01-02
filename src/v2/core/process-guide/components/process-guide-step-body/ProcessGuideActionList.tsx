import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

export interface ProcessGuideActionListProps {
  actions: string[];
  /** Thao tác đang chỉ trên ảnh, đếm từ 0. */
  active?: number;
  /** Có thì bấm được từng thao tác. */
  onSelect?: (index: number) => void;
}

/** Các thao tác đánh số của một bước; bấm một thao tác thì ảnh chỉ đúng chỗ đó. */
export const ProcessGuideActionList: React.FC<ProcessGuideActionListProps> = ({
  actions,
  active,
  onSelect,
}) => (
  <ol className="space-y-1">
    {actions.map((action, i) => (
      <li key={`${i}-${action}`}>
        <V2Button
          type="button"
          variant="ghost"
          aria-current={i === active ? "step" : undefined}
          className={cn(
            "h-auto min-h-11 w-full items-start justify-start gap-2 whitespace-normal p-2 text-left sm:min-h-0",
            i === active && "bg-muted",
          )}
          onClick={() => onSelect?.(i)}
        >
          <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange-600 text-xs font-semibold text-white">
            {i + 1}
          </div>
          <V2Text as="span" weight={i === active ? "semibold" : undefined}>
            {action}
          </V2Text>
        </V2Button>
      </li>
    ))}
  </ol>
);
ProcessGuideActionList.displayName = "ProcessGuideActionList";
