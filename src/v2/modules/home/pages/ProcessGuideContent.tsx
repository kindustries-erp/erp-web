import * as React from "react";
import {
  ProcessGuideBoard,
  ProcessGuideStepList,
  ProcessGuideViewer,
} from "@/v2/core/process-guide";
import {
  V2Button,
  V2EmptyState,
  V2Text,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HomeIntentDetail } from "../components/home-intent-detail";
import { useProcessGuideContent } from "./ProcessGuideContent.hook";
import type { ProcessGuideContentProps } from "./ProcessGuideContent.type";

/** Trang quy trình có lưu đồ: chỉ hiện tab và lưu đồ; ảnh, thao tác, ví dụ nằm trong khung mở khi bấm một bước. */
export const ProcessGuideContent: React.FC<ProcessGuideContentProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const state = useProcessGuideContent(props);
  const { flow, text, intent } = state;

  if (state.isError)
    return (
      <V2EmptyState
        title={t("v2.home.process.guide.loadError")}
        description={t("v2.home.process.guide.loadErrorHint")}
        action={
          <V2Button
            type="button"
            variant="outline"
            onClick={() => void state.retry()}
          >
            {t("v2.home.process.guide.retry")}
          </V2Button>
        }
      />
    );
  if (!flow || !text) return null;

  return (
    <div
      className="min-h-0 flex-1 space-y-5 overflow-y-auto pb-6"
      data-testid="process-guide"
      data-flow={flow.id}
    >
      {intent && (
        <section
          className="space-y-3 rounded-lg border border-border bg-card p-4"
          aria-label={intent.question}
          data-testid="process-intent-detail"
        >
          <V2Text as="h2" weight="semibold">
            {intent.question}
          </V2Text>
          <HomeIntentDetail intent={intent} />
        </section>
      )}
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        transparent
        className="px-0 sm:px-0 md:px-0"
        ariaLabel={t("v2.home.process.guide.flows")}
        tabs={state.flows.map(({ id, icon, text: names }) => ({
          id,
          icon,
          label: names[state.locale].title,
        }))}
        activeTabId={flow.id}
        onTabSelect={state.pickFlow}
      />
      {isMobile ? (
        <ProcessGuideStepList steps={state.steps} onSelect={state.pickStep} />
      ) : (
        <ProcessGuideBoard
          key={flow.id}
          title={text.title}
          diagram={flow.diagram}
          steps={state.steps}
          lanes={text.lanes}
          phases={text.phases}
          decisions={text.decisions}
          branches={text.branches}
          activeId={state.stepId}
          onSelect={state.pickStep}
        />
      )}
      <ProcessGuideViewer
        steps={state.steps}
        stepId={state.stepId}
        onChange={state.pickStep}
        exampleNote={text.lead}
      />
    </div>
  );
};
ProcessGuideContent.displayName = "ProcessGuideContent";
