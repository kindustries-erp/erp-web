import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { ProcessGuideStepView } from "../../processGuideView.type";

export interface ProcessGuideStepStripProps {
  steps: ProcessGuideStepView[];
  activeId: string;
  onSelect: (stepId: string) => void;
}

/** Dải các bước của lưu đồ ở đầu khung hướng dẫn: thấy đang ở bước nào và bấm để nhảy tới bước khác. */
export const ProcessGuideStepStrip: React.FC<ProcessGuideStepStripProps> = ({
  steps,
  activeId,
  onSelect,
}) => {
  const { t } = useV2Translation();
  const activeRef = React.useRef<HTMLLIElement>(null);
  React.useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: "nearest", inline: "center" });
  }, [activeId]);
  return (
    <nav aria-label={t("v2.processGuide.steps")}>
      <ol
        className="flex gap-1 overflow-x-auto pb-1"
        data-testid="process-guide-strip"
      >
        {steps.map((step) => {
          const active = step.id === activeId;
          return (
            <li
              key={step.id}
              ref={active ? activeRef : undefined}
              className="shrink-0"
            >
              <V2Button
                type="button"
                variant={active ? "default" : "ghost"}
                className="min-h-11 gap-1.5 px-2 sm:min-h-0"
                aria-current={active ? "step" : undefined}
                aria-label={t("v2.processGuide.step", {
                  no: step.no,
                  title: step.title,
                })}
                onClick={() => onSelect(step.id)}
              >
                <div
                  className={cn(
                    "grid h-5 w-5 place-items-center rounded-full text-xs font-semibold",
                    active
                      ? "bg-background text-foreground"
                      : "bg-foreground text-background",
                  )}
                >
                  {step.no}
                </div>
                <V2Text as="span" className="text-inherit">
                  {step.title}
                </V2Text>
              </V2Button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
ProcessGuideStepStrip.displayName = "ProcessGuideStepStrip";
