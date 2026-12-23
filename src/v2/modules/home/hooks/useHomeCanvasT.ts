import { useCallback } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

const CHROME_PREFIX = "workflow.";
const FLOWS_LABEL = "workflow.toolbar.flowsLabel";

/**
 * Hàm dịch cho `WorkflowCanvas` của module home: chữ của khung sơ đồ (`workflow.*`)
 * nằm ở `v2.workflowCanvas.*`; khóa còn lại đã có tiền tố v2.
 */
export function useHomeCanvasT(flowsLabelKey = "v2.home.flowsLabel") {
  const { t } = useV2Translation();
  return useCallback(
    (key: string, fallback: string) => {
      if (key === FLOWS_LABEL) return t(flowsLabelKey);
      return t(
        key.startsWith(CHROME_PREFIX)
          ? `v2.workflowCanvas.${key.slice(CHROME_PREFIX.length)}`
          : key,
        fallback,
      );
    },
    [t, flowsLabelKey],
  );
}
