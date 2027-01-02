import * as React from "react";
import { Network, Workflow } from "lucide-react";
import { V2Button, V2EmptyState, V2PageLayout } from "@/v2/shared/components";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../home.locale";
import { HomeGuideDrawer } from "../components/home-guide-drawer";
import { SectionProcessPageDesktop } from "./SectionProcessPage.desktop";
import { useSectionProcessPage } from "./SectionProcessPage.hook";
import { SectionProcessPageMobile } from "./SectionProcessPage.mobile";
import type { SectionProcessPageProps } from "./SectionProcessPage.type";

// Lưu đồ chỉ nạp khi mở phân hệ có lưu đồ
const ProcessGuideContent = React.lazy(async () => ({
  default: (await import("./ProcessGuideContent")).ProcessGuideContent,
}));

/** Trang quy trình của một phân hệ. Có lưu đồ thì hiện lưu đồ kèm hướng dẫn; chưa có thì desktop là sơ đồ (cột bước, hoặc cột phòng ban và hàng bước), điện thoại là danh sách. */
export const SectionProcessPage: React.FC<SectionProcessPageProps> = (
  props,
) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const state = useSectionProcessPage(props);
  const { model, guide, view } = state;

  if (!state.known || !model || !view) {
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

  return (
    <V2PageLayout
      title={state.title}
      desc={t(
        state.hasGuide
          ? "v2.home.process.guide.desc"
          : isMobile
            ? "v2.home.process.desc"
            : view.departments.length
              ? "v2.home.process.canvasDescByDepartment"
              : "v2.home.process.canvasDesc",
      )}
      icon={<Workflow className="h-5 w-5" />}
      contentClassName={isMobile || state.hasGuide ? undefined : "pb-0"}
      actions={
        props.onOpenCompany && (
          <V2Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Network className="h-3.5 w-3.5" />}
            onClick={props.onOpenCompany}
          >
            {t("v2.home.company.viewCompany")}
          </V2Button>
        )
      }
    >
      {state.hasGuide && props.group ? (
        <React.Suspense fallback={null}>
          <ProcessGuideContent
            group={props.group}
            sections={props.sections}
            viewer={state.viewer}
            intents={model.intents}
            intentId={props.intentId}
            flowId={props.flowId}
            stepId={props.stepId}
            stepCards={model.steps.flatMap((step) => step.cards)}
            setup={model.setup}
            legacy={model.legacy}
            actions={model.actions}
            onIntentChange={props.onIntentChange}
            onPositionChange={props.onPositionChange}
            onNavigate={props.onNavigate}
            onViewGuide={state.openGuide}
          />
        </React.Suspense>
      ) : isMobile ? (
        <SectionProcessPageMobile
          intents={model.intents}
          intentId={props.intentId}
          steps={model.steps}
          setup={model.setup}
          legacy={model.legacy}
          actions={model.actions}
          onViewGuide={state.openGuide}
        />
      ) : (
        <SectionProcessPageDesktop
          view={view}
          viewer={state.viewer}
          sections={props.sections}
          intents={model.intents}
          intentId={props.intentId}
          onIntentChange={props.onIntentChange}
          onNavigate={props.onNavigate}
          onViewGuide={state.openGuide}
          t={t}
        />
      )}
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
