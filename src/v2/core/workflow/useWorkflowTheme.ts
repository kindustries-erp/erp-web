import { createContext, useContext, useMemo } from "react";

import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";

import { WORKFLOW_THEMES, type WorkflowTheme } from "./workflowTheme";

/** Theme của sơ đồ đang vẽ, cấp cho thẻ, lane, cột và nhãn mũi tên. */
export const WorkflowThemeContext = createContext<WorkflowTheme>(
  WORKFLOW_THEMES.light,
);

export const useWorkflowThemeContext = () => useContext(WorkflowThemeContext);

/** Theme theo app; lúc xuất PNG/PDF luôn là bản sáng để in và gửi được. */
export function useWorkflowTheme(
  exportMode: boolean,
  seamless = false,
): WorkflowTheme {
  const { mode } = useV2ChartTheme();
  const theme = WORKFLOW_THEMES[exportMode ? "light" : mode];
  return useMemo(
    () => (seamless ? toSeamlessTheme(theme) : theme),
    [theme, seamless],
  );
}

/**
 * Bản hòa vào trang: ô tiêu đề cột và ô góc không tô nền, không đóng khung (chỉ còn gạch
 * chân), để nền trang hiện xuyên qua ở cả giao diện sáng lẫn tối.
 */
export function toSeamlessTheme(theme: WorkflowTheme): WorkflowTheme {
  return {
    ...theme,
    header: {
      ...theme.header,
      background: "transparent",
      border: "transparent",
    },
  };
}
