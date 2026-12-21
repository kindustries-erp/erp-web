import * as React from "react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { V2Badge, V2EmptyState } from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeLaneGroup } from "../../data/homeWorkflowView";
import { TONE_COLOR } from "../home-ecosystem-chart/homeEcosystemGraph.data";
import { HomeWorkflowCard } from "../home-workflow-card";

export interface HomeLaneListProps {
  groups: HomeLaneGroup[];
  actions: WorkflowCardActions;
  onViewGuide: (cardId: string) => void;
  onCardContextMenu: (
    cardId: string,
    event: React.MouseEvent<HTMLElement>,
  ) => void;
}

export const HomeLaneList: React.FC<HomeLaneListProps> = ({
  groups,
  actions,
  onViewGuide,
  onCardContextMenu,
}) => {
  const { t } = useV2Translation();

  if (groups.length === 0) {
    return (
      <V2EmptyState title={t("v2.home.empty", "Không tìm thấy trang nào")} />
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const dotColor = TONE_COLOR[group.tone];
        return (
          <section
            key={group.id}
            aria-label={group.title}
            className="space-y-3"
          >
            <V2OverviewSectionHeader
              title={group.title}
              icon={
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: dotColor }}
                  aria-hidden="true"
                />
              }
              rightSlot={
                <V2Badge
                  variant="secondary"
                  className="h-5 px-2 text-[11px] font-normal tabular-nums text-muted-foreground"
                >
                  {t("v2.home.pagesCount", {
                    unlocked: group.unlockedCount,
                    total: group.totalCount,
                  })}
                </V2Badge>
              }
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.cards.map((card) => (
                <HomeWorkflowCard
                  key={card.id}
                  card={card}
                  action={actions[card.id]}
                  showStageBadge
                  onViewGuide={onViewGuide}
                  onContextMenu={onCardContextMenu}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
