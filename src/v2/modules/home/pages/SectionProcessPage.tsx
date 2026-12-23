import * as React from "react";
import { History, ListChecks, Settings2, Workflow } from "lucide-react";
import {
  V2Button,
  V2EmptyState,
  V2PageLayout,
  V2SearchInput,
} from "@/v2/shared/components";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../home.locale";
import { HomeGuideDrawer } from "../components/home-guide-drawer";
import { HomeIntentList } from "../components/home-intent-list";
import { HomeProcessStepper } from "../components/home-process-stepper";
import { HomeWorkflowCard } from "../components/home-workflow-card";
import type { HomeViewCard } from "../data/homeWorkflowView";
import { useSectionProcessPage } from "./SectionProcessPage.hook";
import type { SectionProcessPageProps } from "./SectionProcessPage.type";

/** Trang quy trình của một phân hệ: việc muốn làm, các bước, thiết lập và bản cũ. */
export const SectionProcessPage: React.FC<SectionProcessPageProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const state = useSectionProcessPage(props);
  const { model, guide } = state;

  if (!state.known || !model) {
    return (
      <V2PageLayout
        title={t("v2.home.process.menuEntry", "Quy trình")}
        icon={<Workflow className="h-5 w-5" />}
      >
        <V2EmptyState
          title={t("v2.home.process.unknown.title")}
          description={t("v2.home.process.unknown.desc")}
          action={
            <V2Button type="button" variant="outline" onClick={props.onGoHome}>
              {t("v2.home.process.unknown.back", "Về Trang chủ")}
            </V2Button>
          }
        />
      </V2PageLayout>
    );
  }
  if (!state.hasAccess) return <V2ForbiddenState onGoHome={props.onGoHome} />;

  const cardGroup = (
    testId: string,
    title: string,
    description: string,
    icon: React.ReactNode,
    cards: HomeViewCard[],
  ) =>
    cards.length > 0 && (
      <section className="space-y-3" aria-label={title} data-testid={testId}>
        <V2OverviewSectionHeader
          title={title}
          description={description}
          icon={icon}
        />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card) => (
            <HomeWorkflowCard
              key={card.id}
              card={card}
              action={model.actions[card.id]}
              onViewGuide={state.openGuide}
            />
          ))}
        </div>
      </section>
    );

  return (
    <V2PageLayout
      title={state.title}
      desc={t("v2.home.process.desc")}
      icon={<Workflow className="h-5 w-5" />}
    >
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pb-6">
        <section
          className="space-y-3"
          aria-label={t("v2.home.process.intentsTitle", "Tôi muốn…")}
        >
          <V2OverviewSectionHeader
            title={t("v2.home.process.intentsTitle", "Tôi muốn…")}
            icon={<ListChecks className="h-3.5 w-3.5" />}
          />
          <V2SearchInput
            value={state.search}
            onChange={state.setSearch}
            placeholder={t("v2.home.process.searchPlaceholder")}
            showTooltip={false}
            debounceMs={150}
          />
          <HomeIntentList
            intents={model.intents}
            query={state.search}
            initialIntentId={props.intentId}
            previewCount={6}
          />
        </section>
        <HomeProcessStepper
          steps={model.steps}
          actions={model.actions}
          onViewGuide={state.openGuide}
        />
        {cardGroup(
          "process-setup",
          t("v2.home.process.setupTitle", "Thiết lập"),
          t("v2.home.process.setupDesc"),
          <Settings2 className="h-3.5 w-3.5" />,
          model.setup,
        )}
        {cardGroup(
          "process-legacy",
          t("v2.home.process.legacyTitle", "Bản cũ"),
          t("v2.home.process.legacyDesc"),
          <History className="h-3.5 w-3.5" />,
          model.legacy,
        )}
      </div>
      <HomeGuideDrawer
        open={guide.open}
        guide={guide.guide}
        action={model.guideAction(guide.cardId)}
        onClose={guide.closeGuide}
        isMinimized={guide.isMinimized}
        onMinimizeChange={guide.setMinimized}
        onSelectCard={guide.openGuide}
      />
    </V2PageLayout>
  );
};
