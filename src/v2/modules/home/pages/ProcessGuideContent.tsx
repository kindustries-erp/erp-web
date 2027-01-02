import * as React from "react";
import { History, LayoutGrid, Settings2 } from "lucide-react";
import {
  ProcessGuideBoard,
  ProcessGuideStepCard,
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
import { cn } from "@/v2/shared/utils/cn";
import { GuideFacts } from "../components/guide-facts";
import { HomeIntentDetail } from "../components/home-intent-detail";
import { HomeIntentPicker } from "../components/home-intent-picker";
import { ProcessCardGroup } from "../components/process-card-group";
import { useProcessGuideContent } from "./ProcessGuideContent.hook";
import type { ProcessGuideContentProps } from "./ProcessGuideContent.type";

/** Nội dung trang quy trình có lưu đồ: chọn việc, sơ đồ, thẻ từng bước có hình và phần tra cứu. */
export const ProcessGuideContent: React.FC<ProcessGuideContentProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const state = useProcessGuideContent(props);
  const { flow, text, intent } = state;
  const groupProps = {
    actions: props.actions,
    onViewGuide: props.onViewGuide,
  };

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
      <HomeIntentPicker
        intents={props.intents}
        value={props.intentId ?? null}
        onChange={(id) => props.onIntentChange?.(id)}
        className="w-full max-w-xl"
      />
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
        variant={V2TabBarVariant.PAGE}
        ariaLabel={t("v2.home.process.guide.flows")}
        tabs={state.flows.map(({ id, text: names }) => ({
          id,
          label: names[state.locale].title,
        }))}
        activeTabId={flow.id}
        onTabSelect={state.pickFlow}
      />
      <V2Text as="p">{text.lead}</V2Text>
      {!isMobile && (
        <ProcessGuideBoard
          key={flow.id}
          title={text.title}
          diagram={flow.diagram}
          steps={state.steps}
          lanes={text.lanes}
          phases={text.phases}
          decisions={text.decisions}
          branches={text.branches}
          activeId={state.activeId}
          onSelect={state.zoom}
        />
      )}
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {state.cards.map(({ step, followUps }) => (
          <div
            key={`${flow.id}/${step.id}`}
            data-guide-card={`${flow.id}/${step.id}`}
            className={cn(
              "grid rounded-lg",
              step.id === state.activeId && "ring-2 ring-primary",
            )}
          >
            <ProcessGuideStepCard
              step={step}
              followUps={followUps}
              onZoom={state.zoom}
            />
          </div>
        ))}
      </div>
      <GuideFacts example={text.example} cases={text.cases} />
      <ProcessCardGroup
        testId="process-others"
        title={t("v2.home.process.guide.others")}
        description={t("v2.home.process.guide.othersDesc")}
        icon={<LayoutGrid className="h-3.5 w-3.5" />}
        cards={state.others}
        {...groupProps}
      />
      <ProcessCardGroup
        testId="process-setup"
        title={t("v2.home.process.setupTitle")}
        description={t("v2.home.process.setupDesc")}
        icon={<Settings2 className="h-3.5 w-3.5" />}
        cards={props.setup}
        {...groupProps}
      />
      <ProcessCardGroup
        testId="process-legacy"
        title={t("v2.home.process.legacyTitle")}
        description={t("v2.home.process.legacyDesc")}
        icon={<History className="h-3.5 w-3.5" />}
        cards={props.legacy}
        {...groupProps}
      />
      <ProcessGuideViewer
        steps={state.steps}
        stepId={state.zoomId}
        onChange={state.zoom}
      />
    </div>
  );
};
ProcessGuideContent.displayName = "ProcessGuideContent";
