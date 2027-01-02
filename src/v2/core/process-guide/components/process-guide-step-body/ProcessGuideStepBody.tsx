import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcessGuideStepView } from "../../processGuideView.type";
import { ProcessGuideOpenButton } from "./ProcessGuideOpenButton";
import { ProcessGuideStepFacts } from "./ProcessGuideStepFacts";

/** Toàn bộ lời của một bước: thao tác đánh số, kết quả, nút mở trang, ví dụ và trường hợp hay gặp. */
export const ProcessGuideStepBody: React.FC<{ step: ProcessGuideStepView }> = ({
  step,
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
        <ol className="space-y-1.5">
          {step.actions.map((action, i) => (
            <li key={`${i}-${action}`} className="flex items-start gap-2">
              <div className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-orange-600 text-xs font-semibold text-white">
                {i + 1}
              </div>
              <V2Text as="span">{action}</V2Text>
            </li>
          ))}
        </ol>
      )}
      {step.result ? (
        <V2Text as="p" weight="medium" className="text-success">
          → {step.result}
        </V2Text>
      ) : (
        step.actions.length === 0 && <V2Text as="p">{step.brief}</V2Text>
      )}
      {step.open && <ProcessGuideOpenButton open={step.open} />}
      <ProcessGuideStepFacts example={step.example} cases={step.cases} />
    </div>
  );
};
ProcessGuideStepBody.displayName = "ProcessGuideStepBody";
