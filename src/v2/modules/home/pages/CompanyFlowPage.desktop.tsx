import * as React from "react";
import {
  WorkflowCanvas,
  WorkflowCanvasVariant,
  type WorkflowCanvasDefinition,
  type WorkflowCardActions,
} from "@/v2/core/workflow";
import { useHomeCanvasT } from "../hooks/useHomeCanvasT";

export interface CompanyFlowPageDesktopProps {
  canvas: WorkflowCanvasDefinition;
  actions: WorkflowCardActions;
}

/** Sơ đồ toàn công ty trên desktop: canvas chạy trái sang phải, hòa vào trang. */
export const CompanyFlowPageDesktop: React.FC<CompanyFlowPageDesktopProps> = ({
  canvas,
  actions,
}) => {
  const t = useHomeCanvasT();
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      data-testid="company-flow-canvas"
    >
      <WorkflowCanvas
        canvas={canvas}
        t={t}
        cardActions={actions}
        fit="width"
        variant={WorkflowCanvasVariant.SEAMLESS}
      />
    </div>
  );
};
