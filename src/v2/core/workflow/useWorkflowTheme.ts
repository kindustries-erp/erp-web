import { createContext, useContext } from "react";

import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";

import { WORKFLOW_THEMES, type WorkflowTheme } from "./workflowTheme";

/** Theme của sơ đồ đang vẽ, cấp cho thẻ, lane, cột và nhãn mũi tên. */
export const WorkflowThemeContext = createContext<WorkflowTheme>(
  WORKFLOW_THEMES.light,
);

export const useWorkflowThemeContext = () => useContext(WorkflowThemeContext);

/** Theme theo app; lúc xuất PNG/PDF luôn là bản sáng để in và gửi được. */
export function useWorkflowTheme(exportMode: boolean): WorkflowTheme {
  const { mode } = useV2ChartTheme();
  return WORKFLOW_THEMES[exportMode ? "light" : mode];
}
