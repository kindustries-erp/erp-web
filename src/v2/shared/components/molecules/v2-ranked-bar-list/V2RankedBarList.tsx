import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { V2RankedBarListProps } from "./V2RankedBarList.type";

const ROW = "flex w-full min-h-11 flex-col items-stretch gap-1 px-2 py-1.5";

/** Danh sách xếp hạng: nhãn, số và thanh dài theo dòng lớn nhất. Bấm dòng để mở danh sách đã lọc. */
export const V2RankedBarList: React.FC<V2RankedBarListProps> = ({
  items,
  color,
  formatValue,
  ariaLabel,
  emptyLabel,
  className,
}) => {
  if (items.length === 0) {
    return (
      <V2Text as="p" variant="body-sm" color="muted" className="py-6">
        {emptyLabel}
      </V2Text>
    );
  }
  const max = Math.max(...items.map((item) => Math.abs(item.value)), 1);

  return (
    <ul aria-label={ariaLabel} className={cn("-mx-2 flex flex-col", className)}>
      {items.map((item) => {
        const content = (
          <>
            <span className="flex w-full items-baseline justify-between gap-3">
              <V2Text as="span" variant="body-sm" truncate>
                {item.label}
              </V2Text>
              <V2Text
                as="span"
                variant="body-sm"
                weight="semibold"
                className="shrink-0 tabular-nums"
              >
                {formatValue(item.value)}
              </V2Text>
            </span>
            {item.description && (
              <V2Text
                as="span"
                variant="caption"
                color="muted"
                truncate
                className="text-left"
              >
                {item.description}
              </V2Text>
            )}
            <V2Progress
              value={(Math.max(0, item.value) / max) * 100}
              tone="neutral"
              color={item.muted ? undefined : color}
            />
          </>
        );
        return (
          <li key={item.key} className="min-w-0">
            {item.onSelect ? (
              <V2Button
                type="button"
                variant="ghost"
                className={cn(ROW, "h-auto whitespace-normal font-normal")}
                onClick={item.onSelect}
              >
                {content}
              </V2Button>
            ) : (
              <div className={ROW}>{content}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
};
V2RankedBarList.displayName = "V2RankedBarList";
