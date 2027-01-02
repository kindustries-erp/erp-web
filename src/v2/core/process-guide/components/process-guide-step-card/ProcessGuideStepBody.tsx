import * as React from "react";
import { V2Text } from "@/v2/shared/components";
import type { ProcessGuideStepView } from "../../processGuideView.type";

/** Thao tác đánh số và kết quả của một bước; dùng ở thẻ và ở khung ảnh lớn. */
export const ProcessGuideStepBody: React.FC<{ step: ProcessGuideStepView }> = ({
  step,
}) => (
  <div className="space-y-2">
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
    {step.result && (
      <V2Text as="p" weight="medium" className="text-success">
        → {step.result}
      </V2Text>
    )}
  </div>
);
ProcessGuideStepBody.displayName = "ProcessGuideStepBody";
