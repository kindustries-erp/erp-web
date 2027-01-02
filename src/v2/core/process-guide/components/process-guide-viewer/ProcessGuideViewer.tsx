import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { V2Button, V2Modal, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import type { ProcessGuideStepView } from "../../processGuideView.type";
import { ProcessGuideShot } from "../process-guide-shot";
import { ProcessGuideStepBody } from "../process-guide-step-body";
import { useProcessGuideViewer } from "./ProcessGuideViewer.hook";
import { ProcessGuideStepStrip } from "./ProcessGuideStepStrip";

export interface ProcessGuideViewerProps {
  steps: ProcessGuideStepView[];
  /** Bước đang mở; `null` là đóng. */
  stepId: string | null;
  onChange: (stepId: string | null) => void;
  /** Một câu nêu bối cảnh của ví dụ, chỉ hiện trong khung Ví dụ. */
  exampleNote?: string;
}

const focusOnOpen = (el: HTMLDivElement | null) =>
  el?.focus({ preventScroll: true });

/** Khung hướng dẫn: dải các bước, ảnh của thao tác đang xem, lời từng thao tác bấm được. */
export const ProcessGuideViewer: React.FC<ProcessGuideViewerProps> = ({
  steps,
  stepId,
  onChange,
  exampleNote,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const view = useProcessGuideViewer({ steps, stepId, onChange });
  const { step, shot, action, previous, next } = view;

  return (
    // Sự kiện React đi qua portal nên phím mũi tên chạy ở mọi chỗ trong hộp thoại, kể cả chân hộp
    <div className="contents" role="presentation" onKeyDown={view.onKeyDown}>
      <V2Modal
        open={Boolean(step)}
        onOpenChange={(open) => !open && onChange(null)}
        size="screen"
        title={
          step && t("v2.processGuide.step", { no: step.no, title: step.title })
        }
        description={step?.lane}
        footer={
          step && (
            <div className="flex w-full items-center justify-between gap-2">
              <V2Button
                type="button"
                variant="outline"
                className="min-h-11 sm:min-h-0"
                disabled={!previous}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
                onClick={previous}
              >
                {t("v2.processGuide.previous")}
              </V2Button>
              {step.actions.length > 0 && (
                <V2Text as="span" color="muted">
                  {t("v2.processGuide.position", {
                    no: action + 1,
                    total: step.actions.length,
                  })}
                </V2Text>
              )}
              <V2Button
                type="button"
                variant="outline"
                className="min-h-11 sm:min-h-0"
                disabled={!next}
                rightIcon={<ChevronRight className="h-4 w-4" />}
                onClick={next}
              >
                {t("v2.processGuide.next")}
              </V2Button>
            </div>
          )
        }
      >
        {step && (
          <div
            className="space-y-3 outline-none"
            data-testid="process-guide-viewer"
            tabIndex={-1}
            ref={focusOnOpen}
          >
            <ProcessGuideStepStrip
              steps={steps}
              activeId={step.id}
              onSelect={view.pickStep}
            />
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
              {shot && (
                <div className="space-y-1.5">
                  <ProcessGuideShot
                    key={shot.src}
                    shot={shot}
                    full={!isMobile}
                    active={action + 1}
                  />
                  <V2Text as="p" color="muted">
                    {t("v2.processGuide.sample")}
                  </V2Text>
                </div>
              )}
              <ProcessGuideStepBody
                step={step}
                activeAction={action}
                onSelectAction={view.pickAction}
                exampleNote={exampleNote}
              />
            </div>
          </div>
        )}
      </V2Modal>
    </div>
  );
};
ProcessGuideViewer.displayName = "ProcessGuideViewer";
