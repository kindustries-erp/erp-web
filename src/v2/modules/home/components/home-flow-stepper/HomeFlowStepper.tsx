import * as React from "react";
import { ChevronRight, Workflow } from "lucide-react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import {
  V2Badge,
  V2Divider,
  V2EmptyState,
  V2Text,
} from "@/v2/shared/components";
import { V2OverviewCard } from "@/v2/shared/components/molecules/v2-overview-card";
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
}

export const HomeFlowStepper: React.FC<HomeFlowStepperProps> = ({
  title,
  stages,
  actions,
  onViewGuide,
  onCardContextMenu,
}) => {
  const { t } = useV2Translation();

  if (stages.length === 0) {
    return (
      <V2EmptyState title={t("v2.home.empty", "Không tìm thấy trang nào")} />
    );
  }

  return (
    <section className="space-y-3" aria-label={title ?? undefined}>
      {title && (
        <V2OverviewSectionHeader
          title={title}
          icon={<Workflow className="h-3.5 w-3.5" />}
        />
      )}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-stretch">
        {stages.map((stage, index) => (
          <React.Fragment key={stage.id}>
            <V2OverviewCard
              padding="md"
              className="flex min-w-0 flex-1 flex-col gap-3"
            >
              <div className="flex items-center gap-2">
                <V2Badge
                  variant="secondary"
                  className="h-5 px-2 text-[11px] font-semibold"
                >
                  {t("v2.home.stepPrefix", { step: stage.stepNumber })}
                </V2Badge>
                <V2Text
                  as="h3"
                  variant="caption"
                  weight="semibold"
                  className="truncate"
                >
                  {stage.title}
                </V2Text>
              </div>
              <V2Divider orientation="horizontal" />
              <div className="flex flex-col gap-2">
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
            </V2OverviewCard>
            {index < stages.length - 1 && (
              <div
                className="hidden items-center justify-center text-muted-foreground/60 lg:flex"
                aria-hidden="true"
              >
                <ChevronRight className="h-4 w-4" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
};
