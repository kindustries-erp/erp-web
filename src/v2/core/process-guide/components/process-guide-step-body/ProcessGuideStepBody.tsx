import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcessGuideStepView } from "../../processGuideView.type";
import { ProcessGuideActionList } from "./ProcessGuideActionList";
import { ProcessGuideOpenButton } from "./ProcessGuideOpenButton";
import { ProcessGuideStepFacts } from "./ProcessGuideStepFacts";

export interface ProcessGuideStepBodyProps {
  step: ProcessGuideStepView;
  /** Thao tác đang chỉ trên ảnh, đếm từ 0. */
  activeAction?: number;
  onSelectAction?: (index: number) => void;
  exampleNote?: string;
}

/** Toàn bộ lời của một bước: thao tác đánh số, kết quả, nút mở trang, ví dụ và trường hợp hay gặp. */
export const ProcessGuideStepBody: React.FC<ProcessGuideStepBodyProps> = ({
  step,
  activeAction,
  onSelectAction,
  exampleNote,
}) => {
  const { t } = useV2Translation();
  return (
    <div className="space-y-3">
      {step.outdated && (
        <V2Text as="p" className="rounded-md bg-warning-bg p-2.5">
          {t("v2.processGuide.outdated")}. {t("v2.processGuide.outdatedHint")}
        </V2Text>
      )}
      {step.actions.length > 0 && (
        <ProcessGuideActionList
          actions={step.actions}
          active={activeAction}
          onSelect={onSelectAction}
        />
      )}
      {step.result ? (
        <V2Text as="p" weight="medium" className="text-success">
          → {step.result}
        </V2Text>
      ) : (
        step.actions.length === 0 && <V2Text as="p">{step.brief}</V2Text>
      )}
      {step.open && <ProcessGuideOpenButton open={step.open} />}
      <ProcessGuideStepFacts
        example={step.example}
        cases={step.cases}
        exampleNote={exampleNote}
      />
    </div>
  );
};
ProcessGuideStepBody.displayName = "ProcessGuideStepBody";
