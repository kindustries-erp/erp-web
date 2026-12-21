import * as React from "react";
import { ArrowLeft, ChevronRight, Workflow } from "lucide-react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import {
  V2Badge,
  V2Button,
  V2Divider,
  V2EmptyState,
  V2Text,
} from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeStageColumn } from "../../data/homeWorkflowView";
import { HomeWorkflowCard } from "../home-workflow-card";

export interface HomeFlowStepperProps {
  title?: string | null;
  stages: HomeStageColumn[];
  actions: WorkflowCardActions;
  onViewGuide: (cardId: string) => void;
  onCardContextMenu: (
    cardId: string,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
  onBack?: () => void;
}

export const HomeFlowStepper: React.FC<HomeFlowStepperProps> = ({
  title,
  stages,
  actions,
  onViewGuide,
  onCardContextMenu,
  onBack,
}) => {
  const { t } = useV2Translation();

  if (stages.length === 0) {
    return (
      <V2EmptyState title={t("v2.home.empty", "Không tìm thấy trang nào")} />
    );
  }

  return (
    <section className="space-y-4" aria-label={title ?? undefined}>
      {(title || onBack) && (
        <div className="flex items-center justify-between gap-3">
          {title ? (
            <V2OverviewSectionHeader
              title={title}
              icon={<Workflow className="h-3.5 w-3.5" />}
            />
          ) : (
            <span />
          )}
          {onBack && (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
              onClick={onBack}
            >
              {t("v2.home.backToHub", "Quay lại bản đồ")}
            </V2Button>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
        {stages.map((stage, index) => (
          <div key={stage.id} className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <V2Badge
                    variant="secondary"
                    className="h-6 shrink-0 rounded-full px-2.5 text-[11px] font-bold"
                  >
                    {t("v2.home.stepPrefix", { step: stage.stepNumber })}
                  </V2Badge>
                  <V2Text
                    as="h3"
                    variant="caption"
                    weight="semibold"
                    className="text-foreground"
                  >
                    {stage.title}
                  </V2Text>
                </div>
                {index < stages.length - 1 && (
                  <ChevronRight
                    className="hidden h-4 w-4 shrink-0 text-muted-foreground/60 lg:block"
                    aria-hidden="true"
                  />
                )}
              </div>
              <V2Divider orientation="horizontal" />
            </div>
            <div className="flex flex-col gap-2.5">
              {stage.cards.map((card) => (
                <HomeWorkflowCard
                  key={card.id}
                  card={card}
                  action={actions[card.id]}
                  onViewGuide={onViewGuide}
                  onContextMenu={onCardContextMenu}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
