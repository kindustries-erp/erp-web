import * as React from "react";
import { ExternalLink, Lock } from "lucide-react";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcessGuideStepView } from "../../processGuideView.type";
import { ProcessGuideShot } from "../process-guide-shot";
import { ProcessGuideStepBody } from "./ProcessGuideStepBody";

export interface ProcessGuideStepCardProps {
  step: ProcessGuideStepView;
  /** Các bước tự diễn ra quanh bước này, hiện gộp trong thẻ. */
  followUps?: ProcessGuideStepView[];
  onZoom: (stepId: string) => void;
}

const StepNumber: React.FC<{ no: number }> = ({ no }) => (
  <div className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background">
    {no}
  </div>
);

/** Thẻ một bước: ảnh đánh số, thao tác, kết quả và nút mở trang. */
export const ProcessGuideStepCard: React.FC<ProcessGuideStepCardProps> = ({
  step,
  followUps = [],
  onZoom,
}) => {
  const { t } = useV2Translation();
  const { open } = step;
  return (
    <article
      aria-label={t("v2.processGuide.step", { no: step.no, title: step.title })}
      data-testid={`process-guide-step-${step.id}`}
      className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
    >
      <header className="flex items-center gap-2">
        <StepNumber no={step.no} />
        <V2Text as="h3" weight="semibold" className="min-w-0 flex-1">
          {step.title}
        </V2Text>
        {step.outdated ? (
          <V2Badge variant="warning">{t("v2.processGuide.outdated")}</V2Badge>
        ) : (
          <V2Text as="span" color="muted">
            {step.lane}
          </V2Text>
        )}
      </header>
      {step.outdated && (
        <V2Text as="p" color="muted">
          {t("v2.processGuide.outdatedHint")}
        </V2Text>
      )}
      {step.shots.map((shot) => (
        <V2Button
          key={shot.src}
          type="button"
          variant="ghost"
          className="h-auto w-full cursor-zoom-in p-0"
          aria-label={t("v2.processGuide.zoom", { no: step.no })}
          onClick={() => onZoom(step.id)}
        >
          <ProcessGuideShot shot={shot} />
        </V2Button>
      ))}
      <ProcessGuideStepBody step={step} />
      {followUps.map((auto) => (
        <div
          key={auto.id}
          className="flex items-start gap-2 rounded-md border border-dashed border-border bg-muted p-2.5"
        >
          <StepNumber no={auto.no} />
          <V2Text as="p">
            {auto.lane}: {auto.result ?? auto.brief}
          </V2Text>
        </div>
      ))}
      {open && (
        <footer className="mt-auto space-y-1">
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-11 sm:min-h-0"
            disabled={Boolean(open.lockedReason)}
            leftIcon={
              open.lockedReason ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <ExternalLink className="h-3.5 w-3.5" />
              )
            }
            onClick={open.onOpen}
          >
            {open.label}
          </V2Button>
          {open.lockedReason && (
            <V2Text as="p" color="muted">
              {open.lockedReason}
            </V2Text>
          )}
        </footer>
      )}
    </article>
  );
};
ProcessGuideStepCard.displayName = "ProcessGuideStepCard";
