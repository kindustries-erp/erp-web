import * as React from "react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { V2OverviewSectionHeader } from "@/v2/shared/components";
import type { HomeViewCard } from "../../data/homeWorkflowView";
import { HomeWorkflowCard } from "../home-workflow-card";

export interface ProcessCardGroupProps {
  testId: string;
  title: string;
  description?: string;
  icon: React.ReactNode;
  cards: HomeViewCard[];
  actions: WorkflowCardActions;
  onViewGuide: (cardKey: string) => void;
}

/** Nhóm thẻ trang có tiêu đề (Thiết lập, Bản cũ, Trang khác); không có thẻ thì không hiện. */
export const ProcessCardGroup: React.FC<ProcessCardGroupProps> = ({
  testId,
  title,
  description,
  icon,
  cards,
  actions,
  onViewGuide,
}) =>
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
            action={actions[card.id]}
            onViewGuide={onViewGuide}
          />
        ))}
      </div>
    </section>
  );
ProcessCardGroup.displayName = "ProcessCardGroup";
