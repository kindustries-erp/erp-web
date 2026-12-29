import * as React from "react";
import { ChevronRight, ListOrdered } from "lucide-react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { V2Badge, V2Divider, V2Text } from "@/v2/shared/components";
import { V2OverviewSectionHeader } from "@/v2/shared/components/molecules/v2-overview-section-header";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { HomeViewCard } from "../../data/homeWorkflowView";
import type { SectionProcessStepStatus } from "../../data/process/sectionProcess.type";
import { HomeWorkflowCard } from "../home-workflow-card";

/** Một bước đã dịch xong, kèm thẻ theo người xem. */
export interface HomeProcessStepView {
  id: string;
  title: string;
  desc: string;
  status: SectionProcessStepStatus;
  cards: HomeViewCard[];
}

export interface HomeProcessStepperProps {
  steps: HomeProcessStepView[];
  /** Hành động theo `card.id`. */
  actions: WorkflowCardActions;
  onViewGuide: (cardId: string) => void;
}

/** Các bước của một phân hệ, theo thứ tự làm việc; một cột trên màn hình hẹp. */
export const HomeProcessStepper: React.FC<HomeProcessStepperProps> = ({
  steps,
  actions,
  onViewGuide,
}) => {
  const { t } = useV2Translation();
  const title = t("v2.home.process.stepsTitle", "Các bước");

  return (
    <section className="space-y-4" aria-label={title}>
      <V2OverviewSectionHeader
        title={title}
        icon={<ListOrdered className="h-3.5 w-3.5" />}
      />
      <ol className="grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {steps.map((step, index) => (
          <li
            key={step.id}
            data-testid={`process-step-${step.id}`}
            className="flex min-w-0 flex-col gap-3"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <V2Badge
                    variant="secondary"
                    className="h-6 shrink-0 rounded-full px-2.5 text-[11px] font-bold"
                  >
                    {t("v2.home.stepPrefix", { step: index + 1 })}
                  </V2Badge>
                  <V2Text
                    as="h3"
                    variant="caption"
                    weight="semibold"
                    className="truncate text-foreground"
                  >
                    {step.title}
                  </V2Text>
                </div>
                {index < steps.length - 1 && (
                  <ChevronRight
                    className="hidden h-4 w-4 shrink-0 text-muted-foreground/60 2xl:block"
                    aria-hidden="true"
                  />
                )}
              </div>
              <V2Text as="p" variant="caption" color="muted">
                {step.desc}
              </V2Text>
              <V2Divider orientation="horizontal" />
            </div>
            {step.status === "missing" ? (
              <div className="flex flex-col items-start gap-1.5">
                <V2Badge variant="warning">
                  {t("v2.home.process.status.missing", "Chưa hỗ trợ")}
                </V2Badge>
                <V2Text as="p" variant="caption" color="muted">
                  {t(
                    "v2.home.process.stepMissing",
                    "Phần mềm chưa có chức năng cho bước này.",
                  )}
                </V2Text>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {step.cards.map((card) => (
                  <HomeWorkflowCard
                    key={card.id}
                    card={card}
                    action={actions[card.id]}
                    onViewGuide={onViewGuide}
                  />
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
};
