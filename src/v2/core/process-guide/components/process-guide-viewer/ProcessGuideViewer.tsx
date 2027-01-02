import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { V2Button, V2Modal, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcessGuideStepView } from "../../processGuideView.type";
import { ProcessGuideShot } from "../process-guide-shot";
import { ProcessGuideStepBody } from "../process-guide-step-body";

export interface ProcessGuideViewerProps {
  steps: ProcessGuideStepView[];
  /** Bước đang mở; `null` là đóng. */
  stepId: string | null;
  onChange: (stepId: string | null) => void;
  /** Bối cảnh của ví dụ xuyên suốt lưu đồ, hiện dưới tên bước. */
  context?: string;
}

/** Khung ảnh lớn: cả màn hình của một bước, chuyển bước bằng nút hoặc phím mũi tên. */
export const ProcessGuideViewer: React.FC<ProcessGuideViewerProps> = ({
  steps,
  stepId,
  onChange,
  context,
}) => {
  const { t } = useV2Translation();
  const index = steps.findIndex((step) => step.id === stepId);
  const step = steps[index];
  const previous = steps[index - 1];
  const next = steps[index + 1];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const target =
      event.key === "ArrowLeft"
        ? previous
        : event.key === "ArrowRight"
          ? next
          : undefined;
    if (target) onChange(target.id);
  };

  return (
    <V2Modal
      open={Boolean(step)}
      onOpenChange={(open) => !open && onChange(null)}
      size="screen"
      title={
        step && t("v2.processGuide.step", { no: step.no, title: step.title })
      }
      description={step && [step.lane, context].filter(Boolean).join(" · ")}
      footer={
        step && (
          <div className="flex w-full items-center justify-between gap-2">
            <V2Button
              type="button"
              variant="outline"
              className="min-h-11 sm:min-h-0"
              disabled={!previous}
              leftIcon={<ChevronLeft className="h-4 w-4" />}
              onClick={() => previous && onChange(previous.id)}
            >
              {t("v2.processGuide.previous")}
            </V2Button>
            <V2Text as="span" color="muted">
              {t("v2.processGuide.position", {
                no: index + 1,
                total: steps.length,
              })}
            </V2Text>
            <V2Button
              type="button"
              variant="outline"
              className="min-h-11 sm:min-h-0"
              disabled={!next}
              rightIcon={<ChevronRight className="h-4 w-4" />}
              onClick={() => next && onChange(next.id)}
            >
              {t("v2.processGuide.next")}
            </V2Button>
          </div>
        )
      }
    >
      {step && (
        <div
          className="grid items-start gap-4 outline-none lg:grid-cols-[minmax(0,1fr)_20rem]"
          data-testid="process-guide-viewer"
          onKeyDown={onKeyDown}
          tabIndex={-1}
          ref={(el) => el?.focus({ preventScroll: true })}
        >
          {step.shots.length > 0 && (
            <div className="space-y-4">
              {step.shots.map((shot) => (
                <ProcessGuideShot key={shot.src} shot={shot} full />
              ))}
            </div>
          )}
          <div className="lg:sticky lg:top-0">
            <ProcessGuideStepBody step={step} />
          </div>
        </div>
      )}
    </V2Modal>
  );
};
ProcessGuideViewer.displayName = "ProcessGuideViewer";
