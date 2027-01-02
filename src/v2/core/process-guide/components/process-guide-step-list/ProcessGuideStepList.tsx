import * as React from "react";
import { ChevronRight } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcessGuideStepView } from "../../processGuideView.type";

export interface ProcessGuideStepListProps {
  steps: ProcessGuideStepView[];
  onSelect: (stepId: string) => void;
}

/** Lưu đồ trên điện thoại: các bước xếp dọc theo thứ tự, bấm một bước để xem hướng dẫn. */
export const ProcessGuideStepList: React.FC<ProcessGuideStepListProps> = ({
  steps,
  onSelect,
}) => {
  const { t } = useV2Translation();
  return (
    <ol className="space-y-2" data-testid="process-guide-list">
      {steps.map((step) => (
        <li key={step.id}>
          <V2Button
            type="button"
            variant="outline"
            className="h-auto min-h-14 w-full justify-start gap-3 whitespace-normal p-3 text-left"
            aria-label={t("v2.processGuide.step", {
              no: step.no,
              title: step.title,
            })}
            onClick={() => onSelect(step.id)}
          >
            <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
              {step.no}
            </div>
            <div className="grid min-w-0 flex-1">
              <V2Text as="span" weight="semibold">
                {step.title}
              </V2Text>
              <V2Text as="span" color="muted">
                {step.lane} · {step.brief}
              </V2Text>
            </div>
            {step.outdated && (
              <V2Badge variant="warning">
                {t("v2.processGuide.outdated")}
              </V2Badge>
            )}
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </V2Button>
        </li>
      ))}
    </ol>
  );
};
ProcessGuideStepList.displayName = "ProcessGuideStepList";
